import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Products, ProductsDocument } from 'src/products/schemas/products.schema';

@Injectable()
export class CategoryService {

    constructor(
        @InjectModel(Category.name)
        private categoryData: Model<CategoryDocument>,
        @InjectModel(Products.name)
        private productData: Model<ProductsDocument>,
    ) { }

    // Create category or subcategory
    async createCategory(dto: CreateCategoryDto) {

        const { name, slug, parent } = dto;

        const existingCategory = await this.categoryData.findOne({
            slug: slug.toLowerCase(),
        });

        if (existingCategory) {
            throw new BadRequestException('Category already exists');
        }

        if (parent) {
            const parentCategory = await this.categoryData.findById(parent);

            if (!parentCategory) {
                throw new NotFoundException('Parent category not found');
            }
        }

        const category = new this.categoryData({
            name,
            slug: slug.toLowerCase(),
            parent: parent ? new Types.ObjectId(parent) : null,
            isActive: dto.isActive ?? true,
        });

        return await category.save();
    }

    // Get all categories

    async findAllCategories() {
        try {
            const categories = await this.categoryData.find()
                .populate('parent', 'name slug')
                .sort({ name: 1 })
                .lean()
                .exec();

            return categories;

        } catch (error) {
            console.error('Unknown error:', error);

            throw error;
        }
    }

    // Get only parent categories
    async findParentCategories() {

        return await this.categoryData.find({
            parent: null,
        });
    }

    // Get subcategories of a category
    async findSubCategories(id: string) {

        const category = await this.categoryData.findById(id);

        if (!category) {
            throw new NotFoundException('Category not found');
        }

        const subCategories = await this.categoryData.find({
            parent: category._id,
        }).lean().exec();

        return subCategories;
    }

    // Update category
    async updateCategory(id: string, dto: UpdateCategoryDto) {

        const { ...updateData } = dto;

        const category = await this.categoryData.findById(id);

        if (!category) {
            throw new NotFoundException('Category not found');
        }

        if (updateData.parent) {

            if (updateData.parent === id) {
                throw new BadRequestException(
                    'Category cannot be its own parent'
                );
            }

            const parentCategory = await this.categoryData.findById(
                updateData.parent
            );

            if (!parentCategory) {
                throw new NotFoundException('Parent category not found');
            }
        }

        if (updateData.slug) {
            const existing = await this.categoryData.findOne({
                slug: updateData.slug.toLowerCase(),
                _id: { $ne: id },
            });

            if (existing) {
                throw new BadRequestException('Slug already exists');
            }

            updateData.slug = updateData.slug.toLowerCase();
        }

        return await this.categoryData.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true,
            }
        );
    }

    // Delete category
    async deleteCategory(id: string) {

        const category = await this.categoryData.findById(id);

        if (!category) {
            throw new NotFoundException('Category not found');
        }

        const hasProducts = await this.productData.exists({
            category: new Types.ObjectId(id),
        });

        if (hasProducts) {
            throw new BadRequestException(
                'Cannot delete category because products are assigned to it'
            );
        }

        const hasChildren = await this.categoryData.exists({
            parent: new Types.ObjectId(id),
        });

        if (hasChildren) {
            throw new BadRequestException(
                'Cannot delete category because subcategories exist'
            );
        }

        return await this.categoryData.findByIdAndDelete(id);
    }

    async findCategoryById(id: Types.ObjectId) {
        return this.categoryData.findById(id).exec();
    }
}