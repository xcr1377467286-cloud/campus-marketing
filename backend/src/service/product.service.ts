import { Inject, Provide } from "@midwayjs/core";
import type {
  Product,
  CreateProductInput,
  UpdateProductInput,
  ProductListParams,
  PaginatedResult,
  Transaction,
  TransactionDetail,
} from "../interface";
import { CourseRepository } from "../repository/course.repository";

@Provide()
export class ProductService {
  @Inject()
  courseRepository: CourseRepository;

  list(params: ProductListParams): PaginatedResult<Product> {
    return this.courseRepository.listProducts(params);
  }

  findById(id: number): Product | null {
    return this.courseRepository.findProductById(id);
  }

  create(input: CreateProductInput, sellerId: number): Product {
    return this.courseRepository.createProduct(input, sellerId);
  }

  update(id: number, input: UpdateProductInput): Product {
    return this.courseRepository.updateProduct(id, input);
  }

  delete(id: number): void {
    this.courseRepository.deleteProduct(id);
  }

  buy(productId: number, buyerId: number): Transaction {
    return this.courseRepository.buyProduct(productId, buyerId);
  }

  getUserProducts(
    userId: number,
    page: number,
    pageSize: number,
  ): PaginatedResult<Product> {
    return this.courseRepository.getUserProducts(userId, page, pageSize);
  }

  getUserPurchases(userId: number): TransactionDetail[] {
    return this.courseRepository.getUserPurchases(userId);
  }

  toggleFavorite(userId: number, productId: number): boolean {
    return this.courseRepository.toggleFavorite(userId, productId);
  }

  getFavoriteIds(userId: number, productIds: number[]): Set<number> {
    return this.courseRepository.getFavoriteIds(userId, productIds);
  }

  getFavorites(
    userId: number,
    page: number,
    pageSize: number,
  ): PaginatedResult<Product> {
    return this.courseRepository.getFavorites(userId, page, pageSize);
  }
}
