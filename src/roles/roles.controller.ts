import { BadRequestException, Body, Controller, Delete, Param, Post, Put, UseGuards } from '@nestjs/common';
import { RolesService } from './roles.service';
import { RolesDto, UpdateRolesDto } from './dto/roles.dto';
import { Types } from 'mongoose';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { PermissionGuard } from 'src/permission/permission.guard';
import { RequirePermissions } from 'src/permission/permission.decorator';

@ApiTags('Roles')

@Controller({
    path: 'roles',
    version: '1'
})
export class RolesController {

    constructor(private readonly roleService: RolesService) { }

    @Post('/add')
    @UseGuards(AuthGuard('jwt'), PermissionGuard)
    @RequirePermissions('roles.create')
    @ApiOperation({summary: 'Create Role'})
    @ApiBody({type: RolesDto})
    @ApiBearerAuth('access-token')
    createRoles(@Body() rolesDto: RolesDto) {
        return this.roleService.createRole(rolesDto);
    }

    @Put('/update')
    @UseGuards(AuthGuard('jwt'), PermissionGuard)
    @RequirePermissions('roles.update')
    @ApiOperation({summary: 'Update Role'})
    @ApiBody({type: UpdateRolesDto})
    @ApiBearerAuth('access-token')
    updateRoles(@Body() updateRolesDto: UpdateRolesDto) {
        return this.roleService.updateRole(updateRolesDto);
    }

    @Delete('/delete/:id')
    @UseGuards(AuthGuard('jwt'), PermissionGuard)
    @RequirePermissions('roles.delete')
    @ApiOperation({summary: 'Delete Role'})
    @ApiBearerAuth('access-token')
    deleteRoles(@Param('id') id: string) {
        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid Role ID');
        }
        const objectId = new Types.ObjectId(id);
        return this.roleService.deleteRole(objectId);
    }

    @Delete('/deleteAll')
    @UseGuards(AuthGuard('jwt'), PermissionGuard)
    @RequirePermissions('roles.deleteAll')
    @ApiOperation({summary: 'Delete All Role'})
    @ApiBearerAuth('access-token')
    deleteAllRoles() {
        return this.roleService.deleteAllRole();
    }

    async onModuleInit(){
        await this.roleService.seedDefaultRoles();
    }
}
