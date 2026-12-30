import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ _id: false })
export class AttributeValue {
    @Prop({ required: true, trim: true })
    value!: string;

    @Prop({ type: [String], default: [] })
    images!: string[];
}

export const AttributeValueSchema =
    SchemaFactory.createForClass(AttributeValue);


@Schema({ _id: false })
export class ProductAttribute {
    @Prop({ required: true, trim: true })
    name!: string;

    @Prop({
        type: [AttributeValueSchema],
        required: true,
        default: []
    })
    values!: AttributeValue[];
}

export const ProductAttributeSchema =
    SchemaFactory.createForClass(ProductAttribute);