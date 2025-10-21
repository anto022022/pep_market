import { Prop, raw, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

// Product Category collection schema
export type ProductFAQListDocument = ProductCategory & Document;

@Schema({ timestamps: true })
export class ProductCategory extends Document {
    @Prop()
    name: string;

    @Prop()
    uniqueId: string;

    @Prop()
    liveUrl: string;

    @Prop()
    __v: number;

    @Prop()
    parentId: string;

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
    // @Prop(raw(seoContentSchema))
    seoContent: Record<string, any>;
};

export const FaqListSchema = SchemaFactory.createForClass(ProductCategory);

// sub Category collection schema

export type SubFAQListDocument = SubCategory & Document;

@Schema({ timestamps: true })
export class SubCategory extends Document {
    @Prop()
    uniqueId: string;

    @Prop()
    liveUrl: string;

    @Prop()
    marketSize: string;

    @Prop()
    averageMargin: string;

    @Prop()
    annualGrowth: string;

    @Prop()
    name: string;

    @Prop()
    parentId: string;

    @Prop()
    existing_image: string;

    @Prop()
    image: string;

    @Prop()
    sub_cat_image_url: string;

    @Prop()
    __v: number;

    @Prop()
    mappedChildren: string[];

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
};

export const SubCategoryFAQListSchema = SchemaFactory.createForClass(SubCategory);