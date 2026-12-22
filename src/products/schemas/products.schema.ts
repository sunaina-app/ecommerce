import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type ProductsDocument = HydratedDocument<Products>;

@Schema({ timestamps: true })

export class Products {

    @Prop()
    name!: string;

    @Prop()
    quantity!: number;

    @Prop()
    price!: number;

    @Prop()
    variant!: string;

    @Prop()
    images!: string[];

    @Prop({type: Types.ObjectId, ref: 'Category', required:true})
    category!:Types.ObjectId;

}

export const ProductsSchema = SchemaFactory.createForClass(Products);