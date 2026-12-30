import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { ProductAttribute, ProductAttributeSchema } from "./product-attribute.schema";
import { ProductVariant, ProductVariantSchema } from "./product-variant.schema";

export type ProductsDocument = HydratedDocument<Products>;

@Schema({ timestamps: true })

export class Products {

    @Prop({ required: true, trim: true })
    name!: string;

    @Prop({ min: 0, default: 0 })
    quantity!: number;

    @Prop({ min: 0, default: 0 })
    price!: number;

    @Prop({ type: [String], default: [] })
    images!: string[];

    @Prop({type: Types.ObjectId, ref: 'Category', required:true})
    category!:Types.ObjectId;

    @Prop({ default: false })
    hasVariants!: boolean;

    @Prop({
        type: [ProductAttributeSchema],
        default: []
    })
    attributes!: ProductAttribute[];

    @Prop({
        type: [ProductVariantSchema],
        default: []
    })
    variants!: ProductVariant[];

}

export const ProductsSchema = SchemaFactory.createForClass(Products);