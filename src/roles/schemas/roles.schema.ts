import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type RolesDocument = HydratedDocument<Roles>;

@Schema({ timestamps: true })
export class Roles {

    @Prop({ unique: true })
    name!: string;

    @Prop({
        type: [String],
        default: [],
    })
    permissions!: string[];

}

export const RoleSchema = SchemaFactory.createForClass(Roles);