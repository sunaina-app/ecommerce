import { Types } from 'mongoose';

export interface ProductAttribute {
    name: string;
    values: {
        value: string;
        images: string[];
    }[];
}

export interface ProductVariant {
    _id?: Types.ObjectId;
    sku: string;
    options: Record<string, string>;
    price: number;
    stock: number;
    isActive: boolean;
}

export interface newProducts {
    _id: string;
    name: string;
    quantity: number;
    price: number;
    images: string[];
    category: Types.ObjectId;
    hasVariants: boolean;
    attributes: ProductAttribute[];
    variants: ProductVariant[];
}