import { Injectable, Logger } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import axios from "axios";
import { Model } from "mongoose";
import { ConfigService } from "src/config/config.service";
import { PricingType } from "src/enum/pricingTypeEnum";
import {
  ExchangeRate,
  ExchangeRateDocument,
} from "src/schema/utilitySchema/exchange-rate.schema";
import { CurrencyCollection } from "src/utility/currencyCollection";

@Injectable()
export class ExchangeRateService {
  constructor(
    @InjectModel(ExchangeRate.name, "app")
    private exchangeRateModel: Model<ExchangeRateDocument>,
    private config: ConfigService
  ) {}

  private readonly logger = new Logger(ExchangeRateService.name);
  private readonly SINGLE_DOC_ID = "singleton-exchange-rates";

  async fetchAndCreateExchangeRateDoc() {
    try {
      const res = await axios.get(
        `https://api.exchangerate.host/live?base=USD&access_key=${this.config.envConfig.exchangeRateApiKey}`
      );

      if (res.data?.success) {
        await this.exchangeRateModel.create({
          _id: this.SINGLE_DOC_ID,
          source: res.data.source,
          quotes: res.data.quotes,
        });

        this.logger.log("Exchange rates created successfully");
      } else {
        this.logger.warn("Exchange rate API returned unsuccessful response");
      }
    } catch (error) {
      this.logger.error("Failed to fetch or create exchange rates", error);
    }
  }

  // 1. Fetch and update exchange rate (upsert)
  async fetchAndUpdateRates(): Promise<void> {
    try {
      const res = await axios.get(
        `https://api.exchangerate.host/live?base=USD&access_key=${this.config.envConfig.exchangeRateApiKey}`
      );

      if (res.data?.success) {
        await this.exchangeRateModel.findByIdAndUpdate(
          this.SINGLE_DOC_ID,
          {
            _id: this.SINGLE_DOC_ID,
            source: res.data.source,
            quotes: res.data.quotes,
          },
          { upsert: true, new: true }
        );

        this.logger.log("Exchange rates updated successfully");
      } else {
        this.logger.warn("Exchange rate API returned unsuccessful response");
      }
    } catch (error) {
      this.logger.error("Failed to fetch or update exchange rates", error);
    }
  }

  // 2. Get latest stored exchange rate quotes
  async getLatestRates(): Promise<Record<string, number>> {
    let doc = await this.exchangeRateModel.findById(this.SINGLE_DOC_ID).lean();

    if (!doc) {
      await this.fetchAndCreateExchangeRateDoc();
      doc = await this.exchangeRateModel.findById(this.SINGLE_DOC_ID).lean();
    }

    const isOutdated =
      !doc ||
      !doc.updatedAt ||
      new Date(doc.updatedAt).getTime() < Date.now() - 24 * 60 * 60 * 1000;

    if (isOutdated) {
      this.logger.warn(
        "Exchange rates not found or outdated, fetching new rates"
      );

      await this.fetchAndUpdateRates();
      doc = await this.exchangeRateModel.findById(this.SINGLE_DOC_ID).lean();
    }

    if (!doc) {
      throw new Error("Failed to retrieve exchange rates after update");
    }

    return doc.quotes || {};
  }

  // 3. Currency converter using stored exchange rates
  async convertCurrency(
    amount: number,
    fromCurrency: string,
    toCurrency: string
  ): Promise<number> {
    const exchangeRates = await this.getLatestRates();

    const fromRate =
      fromCurrency.toUpperCase() === "USD"
        ? 1
        : (exchangeRates[`USD${fromCurrency.toUpperCase()}`] ?? 1);
    const toRate =
      toCurrency.toUpperCase() === "USD"
        ? 1
        : (exchangeRates[`USD${toCurrency.toUpperCase()}`] ?? 1);

    if (!fromRate || !toRate) {
      throw new Error(
        `Unsupported currency code: ${fromCurrency} or ${toCurrency}`
      );
    }

    const convertedAmount = (amount / fromRate) * toRate;
    return parseFloat(convertedAmount.toFixed(2));
  }

  getCurrencyObj(code: string) {
    return CurrencyCollection[code] ?? CurrencyCollection["USD"];
  }

  async convertProductPricing(
    product: any,
    toCurrencyCode: string
  ): Promise<any> {
    if (
      product.pricing.pricingType === PricingType.REQUEST_QUOTE ||
      product.pricing.pricingType === PricingType.NEGOTIABLE
    ) {
      return product;
    }
    const fromCurrencyCode = product.currency?.code;
    const pricing = product.pricing;

    if (
      !pricing ||
      !fromCurrencyCode ||
      !toCurrencyCode ||
      toCurrencyCode.toUpperCase() === fromCurrencyCode.toUpperCase()
    )
      return product;

    const convertPricing = async (pricingObj: any) => {
      const pricingType = pricingObj.pricingType;

      if (pricingType === PricingType.FIXED) {
        pricingObj.unitPrice = await this.convertCurrency(
          pricingObj.unitPrice,
          fromCurrencyCode,
          toCurrencyCode
        );
      }

      if (pricingType === PricingType.PRICE_RANGE) {
        pricingObj.minPrice = await this.convertCurrency(
          pricingObj.minPrice,
          fromCurrencyCode,
          toCurrencyCode
        );
        pricingObj.maxPrice = await this.convertCurrency(
          pricingObj.maxPrice,
          fromCurrencyCode,
          toCurrencyCode
        );
      }

      if (pricingType === PricingType.BULK) {
        pricingObj.bulkPrices = await Promise.all(
          pricingObj.bulkPrices.map(async (bp) => ({
            ...bp,
            price: await this.convertCurrency(
              bp.price,
              fromCurrencyCode,
              toCurrencyCode
            ),
          }))
        );
      }

      return pricingObj;
    };

    // Convert main product pricing
    product.pricing = await convertPricing({ ...pricing });

    // Convert active offer pricing if present
    if (product.activeOffer?.offerInfo?.pricing) {
      product.activeOffer.offerInfo.pricing = await convertPricing({
        ...product.activeOffer.offerInfo.pricing,
      });

      // Update activeOffer currency
      product.activeOffer.offerInfo.currency =
        this.getCurrencyObj(toCurrencyCode);
    }

    // Update product currency
    product.currency = this.getCurrencyObj(toCurrencyCode);

    return product;
  }
}
