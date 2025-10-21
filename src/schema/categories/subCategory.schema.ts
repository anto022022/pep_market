import { Prop, raw, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type SubCategoryDocument = SubCategory & Document;

@Schema({ timestamps: true })
export class SubCategory {
  @Prop({ required: true, unique: true })
  uniqueId: string;

  @Prop({ required: true, unique: true })
  liveUrl: string;

  @Prop({ required: true })
  name: string;

  @Prop({ type: Types.ObjectId, ref: "Category", required: true })
  parentId: Types.ObjectId;

  @Prop({ type: [Types.ObjectId], ref: "ProductCategory" })
  mappedChildren: Types.ObjectId[];

  @Prop({ required: true })
  marketSize: string;

  @Prop({ required: true })
  annualGrowth: string;

  @Prop({ required: true })
  averageMargin: string;

  @Prop({ required: true })
  image: string;

  @Prop(raw({
    keywords: {
      head: [String],
      long_tail: [String],
      variants: [String],
    },
    by_lang: {
      en: {
        intro_html: String,
        buyers_guide_html: String,
        faqs: [{
          question: String,
          answer_html: String
        }],
        llm_text: String,
        meta: {
          title: String,
          description: String
        },
        schema: {
          breadcrumb_jsonld: Object,
          faqpage_jsonld: Object,
          itemlist_jsonld: Object
        },
        links_html: String
      },
      ta: {
        intro_html: String,
        buyers_guide_html: String,
        faqs: [Object],
        llm_text: String,
        meta: {
          title: String,
          description: String
        },
        schema: {
          breadcrumb_jsonld: Object,
          faqpage_jsonld: Object,
          itemlist_jsonld: Object
        },
        links_html: String
      },
      hi: {
        intro_html: String,
        buyers_guide_html: String,
        faqs: [Object],
        llm_text: String,
        meta: {
          title: String,
          description: String
        },
        schema: {
          breadcrumb_jsonld: Object,
          faqpage_jsonld: Object,
          itemlist_jsonld: Object
        },
        links_html: String
      },
      ar: {
        intro_html: String,
        buyers_guide_html: String,
        faqs: [Object],
        llm_text: String,
        meta: {
          title: String,
          description: String
        },
        schema: {
          breadcrumb_jsonld: Object,
          faqpage_jsonld: Object,
          itemlist_jsonld: Object
        },
        links_html: String
      }
    }
  }))
  seoContent: Record<string, any>;

}

export const SubCategorySchema = SchemaFactory.createForClass(SubCategory);
