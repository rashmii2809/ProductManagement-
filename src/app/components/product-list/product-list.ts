
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { finalize } from 'rxjs';

import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-list.html',

  // styleUrls works with Angular 16 and newer
  styleUrls: ['./product-list.css']
})
export class ProductList implements OnInit {

  products: Product[] = [];

  errorMessage = '';
  successMessage = '';

  showAddForm = false;
  editingProductId: number | null = null;

  isSubmitting = false;
  isLoading = false;

  productForm: FormGroup;

  constructor(
    private productService: ProductService,
    private fb: FormBuilder
  ) {
    this.productForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      price: [null, [Validators.required, Validators.min(0.01)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      category: ['', Validators.required],
      thumbnail: ['']
    });
  }

  // Automatically load products when application starts
  ngOnInit(): void {
    this.loadProducts();
  }

  get f() {
    return this.productForm.controls;
  }

  // GET API
 loadProducts(): void {

  this.isLoading = true;
  this.errorMessage = '';

  // First load products from browser storage
  const savedProducts = localStorage.getItem('products');

  if (savedProducts) {
    try {
      this.products = JSON.parse(savedProducts);
    } catch {
      localStorage.removeItem('products');
    }
  }

  // Then fetch latest products from API
  this.productService.getProducts()
    .pipe(
      finalize(() => {
        this.isLoading = false;
      })
    )
    .subscribe({

      next: (response) => {

        if (response && Array.isArray(response.products)) {

          this.products = response.products;

          // Save products in browser storage
          localStorage.setItem(
            'products',
            JSON.stringify(this.products)
          );

          console.log('Products loaded successfully');

        }

      },

      error: (error) => {

        console.error('API Error:', error);

        if (this.products.length > 0) {

          this.errorMessage =
            'Showing saved products. API is temporarily unavailable.';

        } else {

          this.errorMessage =
            error.message || 'Unable to load products.';

        }

      }

    });
}

  // Open Add Product Form
  openAddForm(): void {

    this.successMessage = '';
    this.errorMessage = '';

    this.editingProductId = null;

    this.productForm.reset();

    this.showAddForm = true;
  }

  // Open Edit Product Form
  openEditForm(product: Product): void {

    if (product.id === undefined) {

      this.errorMessage = 'Invalid product ID.';
      return;

    }

    this.successMessage = '';
    this.errorMessage = '';

    this.editingProductId = product.id;

    this.productForm.patchValue({

      title: product.title,
      price: product.price,
      description: product.description,
      category: product.category,
      thumbnail: product.thumbnail || ''

    });

    this.showAddForm = true;
  }

  // Cancel Form
  cancelAdd(): void {

    this.showAddForm = false;
    this.editingProductId = null;

    this.productForm.reset();

  }

  // Save Product - POST and PUT
  saveProduct(): void {

    if (this.productForm.invalid) {

      this.productForm.markAllAsTouched();
      return;

    }

    this.isSubmitting = true;

    this.errorMessage = '';
    this.successMessage = '';

    const formValue = this.productForm.getRawValue();

    const productData: Product = {

      title: formValue.title.trim(),
      price: Number(formValue.price),
      description: formValue.description.trim(),
      category: formValue.category.trim(),

      thumbnail: formValue.thumbnail?.trim() ||
        'https://placehold.co/300x200?text=Product'

    };

    // UPDATE PRODUCT - PUT API
    if (this.editingProductId !== null) {

      const id = this.editingProductId;

      this.productService.updateProduct(id, productData).subscribe({

        next: (response) => {

          this.products = this.products.map(product =>

            product.id === id

              ? {
                  ...product,
                  ...productData,
                  ...response,
                  id
                }

              : product

          );

          this.successMessage = 'Product updated successfully!';

          this.finishForm();

        },

        error: (error) => {

          this.errorMessage =
            error.message || 'Unable to update product.';

          this.isSubmitting = false;

        }

      });

      return;
    }

    // ADD NEW PRODUCT - POST API
    this.productService.addProduct(productData).subscribe({

      next: (response) => {

        this.products = [
          { ...productData, ...response },
          ...this.products
        ];

        this.successMessage = 'Product added successfully!';

        this.finishForm();

      },

      error: (error) => {

        this.errorMessage =
          error.message || 'Unable to add product.';

        this.isSubmitting = false;

      }

    });

  }

  // DELETE PRODUCT - DELETE API
  deleteProduct(product: Product): void {

    if (product.id === undefined) {

      this.errorMessage = 'Invalid product ID.';
      return;

    }

    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${product.title}"?`
    );

    if (!confirmDelete) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.productService.deleteProduct(product.id).subscribe({

      next: () => {

        this.products = this.products.filter(
          item => item.id !== product.id
        );

        this.successMessage = 'Product deleted successfully!';

      },

      error: (error) => {

        this.errorMessage =
          error.message || 'Unable to delete product.';

      }

    });

  }

  // Reset Form After Successful Save
  private finishForm(): void {

    this.isSubmitting = false;

    this.showAddForm = false;

    this.editingProductId = null;

    this.productForm.reset();

  }

}
