import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards, } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { AuthGuard } from '@nestjs/passport';
import { PermissionGuard } from 'src/common/guards/permission.guard';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { CategoryService } from './category.service';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Category')
@Controller({
    path: 'category',
    version: '1',
})
@UseGuards(AuthGuard('jwt'), PermissionGuard)
export class CategoryController {

    constructor(private categoryService: CategoryService) { }

    @Post('/addCategory')
    @RequirePermissions('category.create')
    @ApiOperation({ summary: 'Add category for the products' })
    @ApiBearerAuth('access-token')
    createCategory(@Body() dto: CreateCategoryDto) {
        return this.categoryService.createCategory(dto);
    }

    @Get('/all')
    @ApiOperation({ summary: 'Fetch list of all category' })
    @ApiBearerAuth('access-token')
    findAllCategories() {
        return this.categoryService.findAllCategories();
    }

    @Get('/parents')
    @ApiOperation({ summary: 'Fetch list of all parent category' })
    @ApiBearerAuth('access-token')
    findParentCategories() {
        return this.categoryService.findParentCategories();
    }

    @Get('/:id/subcategories')
    @ApiOperation({ summary: 'Fetch list of specific sub-category' })
    @ApiBearerAuth('access-token')
    findSubCategories(@Param('id') id: string) {
        return this.categoryService.findSubCategories(id);
    }

    @Put('/update/:id')
    @RequirePermissions('category.update')
    @ApiOperation({ summary: 'Update the specific category or sub-category' })
    @ApiBearerAuth('access-token')
    updateCategory(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
        return this.categoryService.updateCategory(id, dto);
    }

    @Delete('/delete/:id')
    @RequirePermissions('category.delete')
    @ApiOperation({ summary: 'Delete the specific category or sub-category' })
    @ApiBearerAuth('access-token')
    deleteCategory(@Param('id') id: string) {
        return this.categoryService.deleteCategory(id);
    }
}