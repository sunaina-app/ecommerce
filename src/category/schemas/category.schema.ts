import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type CategoryDocument = HydratedDocument<Category>;

@Schema({timestamps:true})
export class Category{

    @Prop({
        required:true,
        trim:true
    })

    name!:string;

    @Prop({
        required:true,
        unique:true,
        lowercase:true,
        trim:true
    })

    slug!:string;

    @Prop({
        type: Types.ObjectId,
        ref: Category.name,
        default:null
    })

    parent?:Types.ObjectId | null;

    @Prop({
        default:true
    })

    isActive?:boolean;

}

export const CategorySchema = SchemaFactory.createForClass(Category);