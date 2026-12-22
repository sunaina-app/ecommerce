import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { RolesDto, UpdateRolesDto } from './dto/roles.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Roles } from './schemas/roles.schema';
import { Model, Types } from 'mongoose';
import { RolesInterface } from './interfaces/roles.interface';
import { PERMISSIONS } from 'src/constants/permissions';

@Injectable()
export class RolesService {

    constructor(
        @InjectModel(Roles.name) private rolesData: Model<Roles>,
    ) { }

    async createRole(rolesDto: RolesDto): Promise<RolesInterface> {

        const { name, permission } = rolesDto;

        const existingRole = await this.rolesData.findOne({
            name: name.toLowerCase()
        });

        if (existingRole) {
            throw new BadRequestException('Role already added');
        }

        const allPermissions: string[] = Object.values(PERMISSIONS)
            .flatMap(module => Object.values(module));

        const uniquePermissions = [...new Set(permission)];

        const invalidPermissions = uniquePermissions.filter(
            p => !allPermissions.includes(p)
        );

        if (invalidPermissions.length > 0) {
            throw new BadRequestException(
                `Invalid permissions: ${invalidPermissions.join(', ')}`
            );
        }

        const newRole = new this.rolesData({
            name: name.toLowerCase(),
            permissions: uniquePermissions
        });

        const saveRole = await newRole.save();

        const roleObject = saveRole.toObject();


        return {
            ...roleObject,
            _id: saveRole._id.toString(),
            permissions: uniquePermissions
        };

    }

    async updateRole(updateRolesDto: UpdateRolesDto): Promise<RolesInterface> {

        const { id, ...updateData } = updateRolesDto;

        const updateRole = await this.rolesData.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updateRole) {
            throw new NotFoundException(`Role with id ${id} not found`);
        }

        const returnRole = updateRole.toObject();


        return {
            ...returnRole,
            _id: returnRole._id.toString(),
            permissions: returnRole.permissions
        }

    }

    async deleteRole(id: Types.ObjectId): Promise<RolesInterface> {

        const deleteRole = await this.rolesData.findByIdAndDelete(id);

        if (!deleteRole) {
            throw new NotFoundException(`Role with id ${id} not found`);
        }

        const returnRole = deleteRole.toObject();


        return {
            ...returnRole,
            _id: returnRole._id.toString(),
            permissions: returnRole.permissions
        }

    }

    async deleteAllRole() {
        const deleteAll = await this.rolesData.deleteMany({});
        if (!deleteAll) {
            throw new NotFoundException(`Roles not found`);
        }

        return {
            deletedCount: deleteAll.deletedCount,
        };
    }
}
