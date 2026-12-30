import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Users, UsersDocument } from 'src/users/schemas/users.schema';
import { hasPermission } from 'src/utils/permission.utils';

@Injectable()
export class PermissionGuard implements CanActivate {

    constructor(private reflector: Reflector,
        @InjectModel(Users.name) private usersData: Model<UsersDocument>,) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {

        const requiredPermissions =
            this.reflector.getAllAndOverride<string[]>(
                'permissions',
                [
                    context.getHandler(),
                    context.getClass(),
                ],
            );

        if (!requiredPermissions || requiredPermissions.length === 0) {
            return true;
        }

        const request = context.switchToHttp().getRequest();

        const user = request.user;

        if (!user) {
            throw new ForbiddenException('User not authenticated');
        }

        const userData = await this.usersData
            .findById(user.sub)
            .populate({
                path: 'role',
                select: 'name permissions',
            });

        if (!userData || !userData.role) {
            throw new ForbiddenException('Role not found');
        }

        const role = userData.role as any;

        const rolePermissions: string[] = role.permissions;

        if (!Array.isArray(rolePermissions)) {
            throw new ForbiddenException('Role permissions not found');
        }

        const isAllowed = requiredPermissions.every(
            permission => hasPermission([...rolePermissions],permission)
        );

        if (!isAllowed) {
            throw new ForbiddenException('You do not have permission');
        }

        return true;
    }
}