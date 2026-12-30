import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ _id: true })
export class ProductVariant {

    @Prop({ required: true, trim: true })
    sku!: string;

    @Prop({
        type: Map,
        of: String,
        required: true
    })
    options!: Record<string, string>;

    @Prop({ required: true, min: 0 })
    price!: number;

    @Prop({ required: true, min: 0, default: 0 })
    stock!: number;

    @Prop({ default: true })
    isActive!: boolean;
}

export const ProductVariantSchema =
    SchemaFactory.createForClass(ProductVariant);