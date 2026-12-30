import { BadRequestException, Body, Controller, Delete, Get, MaxFileSizeValidator, Param, ParseFilePipe, Post, Put, Query, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductDto, UpdateProductDto } from './dto/products.dto';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { AnyFilesInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { PERMISSIONS } from 'src/constants/permissions';
import { PermissionGuard } from 'src/common/guards/permission.guard';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { GenerateVariantsDto } from './dto/generate-variants.dto';

@ApiTags('Products')
@Controller({
    path: 'products',
    version: '1'
})
export class ProductsController {

    constructor(private readonly productService: ProductsService) { }

    @Post('/add')
    @UseGuards(AuthGuard, PermissionGuard)
    @RequirePermissions(PERMISSIONS.PRODUCT.CREATE)
    @ApiOperation({ summary: 'Add product' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({ type: ProductDto })
    @ApiBearerAuth('access-token')

    @UseInterceptors(
        AnyFilesInterceptor({
            storage: diskStorage({
                destination: './uploads/product',
                filename: (req, file, callback) => {

                    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
                    const ext = extname(file.originalname).toLowerCase();
                    callback(null, `product-${uniqueSuffix}${ext}`);

                },
            }),

            limits: {
                fileSize: 2 * 1024 * 1024,
                files: 30,
            },

            fileFilter: (req, file, callback) => {
                const ext = extname(file.originalname).toLowerCase();
                if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
                    return callback(
                        new BadRequestException(
                            'Only JPG, JPEG, PNG and WEBP files are allowed',
                        ),
                        false,
                    )
                }

                const allowedMime = ['image/jpeg', 'image/jpg', 'image/webp', 'image/png'];

                if (!allowedMime.includes(file.mimetype)) {
                    return callback(
                        new BadRequestException(
                            'Invalid Image Type',
                        ),
                        false,
                    )
                }

                callback(null, true);
            }
        })
    )

    addNewProduct(
        @Body() createProductDto: ProductDto,
        @UploadedFiles() files: Express.Multer.File[],
    ) {

        const allFiles = files || [];
        const getPath = (file: Express.Multer.File) => file.path.replace(/\\/g, '/');

        // 1. Separate product images and color images
        const productImages = allFiles.filter((f) => f.fieldname === 'image').map(getPath);
        const attributeImages = allFiles.filter((f) => f.fieldname === 'attributeImages');

        // 2. Replace each file name with its saved path
        createProductDto.attributes?.forEach((attribute) => {
            attribute.values.forEach((value) => {
                value.images = value.images?.map((name) => {
                    const file = attributeImages.find((f) => f.originalname.toLowerCase() === name.toLowerCase());
                    if (!file) throw new BadRequestException(`Image "${name}" was not uploaded`);
                    return getPath(file);
                });
            });
        });

        // 3. Save
        return this.productService.createProduct(createProductDto, productImages);
    }

    @Put('/update/:id')
    @UseGuards(AuthGuard, PermissionGuard)
    @RequirePermissions(PERMISSIONS.PRODUCT.UPDATE)
    @ApiOperation({ summary: 'Update product' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({ type: UpdateProductDto })
    @ApiBearerAuth('access-token')

    @UseInterceptors(
        AnyFilesInterceptor({
            storage: diskStorage({
                destination: './uploads/product',
                filename: (req, file, callback) => {

                    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
                    const ext = extname(file.originalname).toLowerCase();
                    callback(null, `product-${uniqueSuffix}${ext}`);

                }
            }),

            limits: {
                fileSize: 2 * 1024 * 1024,
                files: 30,
            },

            fileFilter: (req, file, callback) => {
                const ext = extname(file.originalname).toLowerCase();
                if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
                    return callback(
                        new BadRequestException(
                            'Only JPG, JPEG, PNG and WEBP files are allowed',
                        ),
                        false,
                    )
                }

                const allowedMime = ['image/jpeg', 'image/jpg', 'image/webp', 'image/png'];

                if (!allowedMime.includes(file.mimetype)) {
                    return callback(
                        new BadRequestException(
                            'Invalid Image Type',
                        ),
                        false,
                    )
                }

                callback(null, true);

            }
        })
    )

    updateProductData(
        @Param('id') id: string,
        @Body() updateProductDto: UpdateProductDto,
        @UploadedFiles() files: Express.Multer.File[]
    ) {

        if (!(Types.ObjectId.isValid(id))) {
            throw new BadRequestException('Invalid Product id');
        }

        // 2. Separate product images and color images
        const allFiles = files || [];
        const getPath = (file: Express.Multer.File) => file.path.replace(/\\/g, '/');
        const productImages = allFiles.filter((f) => f.fieldname === 'image').map(getPath);
        const attributeImages = allFiles.filter((f) => f.fieldname === 'attributeImages');

        // 3. Keep old paths, replace new file names with saved paths
        updateProductDto.attributes?.forEach((attribute) => {
            attribute.values.forEach((value) => {
                value.images = value.images?.map((name) => {
                    if (name.startsWith('uploads/product/')) return name; // old image
                    const file = attributeImages.find((f) => f.originalname.toLowerCase() === name.toLowerCase());
                    if (!file) throw new BadRequestException(`Image "${name}" was not uploaded`);
                    return getPath(file);
                });
            });
        });

        // 4. Update
        return this.productService.updateProduct(new Types.ObjectId(id), updateProductDto, productImages);
    }


    @Delete('/delete/:id')
    @UseGuards(AuthGuard, PermissionGuard)
    @RequirePermissions(PERMISSIONS.PRODUCT.DELETE)
    @ApiOperation({ summary: 'Delete specific product' })
    @ApiBearerAuth('access-token')

    deleteParticularProduct(@Param('id') id: string) {
        if (!(Types.ObjectId.isValid(id))) {
            throw new BadRequestException('Invalid Product id');
        }
        const objectId = new Types.ObjectId(id);
        return this.productService.deleteOneProduct(objectId);
    }

    @Delete('/deleteAll')
    @UseGuards(AuthGuard, PermissionGuard)
    @RequirePermissions(PERMISSIONS.PRODUCT.DELETE_ALL)
    @ApiOperation({ summary: 'Delete all products' })
    @ApiBearerAuth('access-token')

    deleteAllProducts() {
        return this.productService.deleteAllProduct();
    }

    @Get('/all')
    @UseGuards(AuthGuard, PermissionGuard)
    @RequirePermissions(PERMISSIONS.PRODUCT.FIND)
    @ApiOperation({ summary: 'Fetch all products list' })
    @ApiBearerAuth('access-token')

    findAllProduct(@Query() paginationDto: PaginationQueryDto) {
        return this.productService.listAllProducts(paginationDto);
    }

    @Get('/details/:id')
    @UseGuards(AuthGuard, PermissionGuard)
    @RequirePermissions(PERMISSIONS.PRODUCT.FIND_PARTICULAR)
    @ApiOperation({ summary: 'Fetch specific product from the list' })
    @ApiBearerAuth('access-token')

    findParticularProduct(@Param('id') id: string) {
        if (!(Types.ObjectId.isValid(id))) {
            throw new BadRequestException('Invalid Product id');
        }
        const objectId = new Types.ObjectId(id);
        return this.productService.findOneProduct(objectId);
    }

    @Post('generate-variants')
    @UseGuards(AuthGuard, PermissionGuard)
    @RequirePermissions(PERMISSIONS.PRODUCT.GENERATE_VARIANT)
    @ApiOperation({ summary: 'Fetch specific product from the list' })
    @ApiConsumes('application/json')
    @ApiBody({ type: GenerateVariantsDto })
    @ApiBearerAuth('access-token')
    generateProductVariants(
        @Body() dto: GenerateVariantsDto
    ) {
        return this.productService.generateProductVariants(dto);
    }
}
