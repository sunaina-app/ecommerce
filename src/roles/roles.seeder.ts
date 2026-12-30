import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { PERMISSIONS } from "src/constants/permissions";
import { Model } from "mongoose";
import { Roles } from "./schemas/roles.schema";

@Injectable()
export class RolesSeeder {

    constructor(
        @InjectModel(Roles.name) private rolesData: Model<Roles>,
    ) { }

    async seedDefaultRoles() {

        const allPermissions = Object.values(PERMISSIONS).flatMap(group => Object.values(group));
        await this.rolesData.updateOne(
            { name: 'super-admin' },
            {
                $set: {
                    name: 'super-admin',
                    permissions: allPermissions,
                },
            },
            { upsert: true }
        )
    }
}