
import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpErrorResponse
} from '@angular/common/http';

import {
  Observable,
  catchError,
  throwError,
  timeout,
  TimeoutError
} from 'rxjs';

import { Product } from '../models/product';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl = 'https://dummyjson.com/products';

  constructor(private http: HttpClient) {}

  // GET API - Fetch all products
  getProducts(): Observable<any> {

    return this.http.get<any>(this.apiUrl).pipe(

      timeout(15000),

      catchError((error) => this.handleError(error))

    );

  }

  // POST API - Add product
  addProduct(product: Product): Observable<any> {

    return this.http.post<any>(
      `${this.apiUrl}/add`,
      product
    ).pipe(

      catchError((error) => this.handleError(error))

    );

  }

  // PUT API - Update complete product
  updateProduct(id: number, product: Product): Observable<any> {

    return this.http.put<any>(
      `${this.apiUrl}/${id}`,
      product
    ).pipe(

      catchError((error) => this.handleError(error))

    );

  }

  // PATCH API - Update partial product
  patchProduct(
    id: number,
    product: Partial<Product>
  ): Observable<any> {

    return this.http.patch<any>(
      `${this.apiUrl}/${id}`,
      product
    ).pipe(

      catchError((error) => this.handleError(error))

    );

  }

  // DELETE API - Delete product
  deleteProduct(id: number): Observable<any> {

    return this.http.delete<any>(
      `${this.apiUrl}/${id}`
    ).pipe(

      catchError((error) => this.handleError(error))

    );

  }

  // Common Error Handling
  private handleError(error: any) {

    console.error('API Error:', error);

    let errorMessage = 'Something went wrong!';

    if (error instanceof TimeoutError) {

      errorMessage = 'Request timed out. Please try again.';

    }
    else if (error instanceof HttpErrorResponse) {

      if (error.status === 0) {

        errorMessage =
          'Network error. Check your internet connection.';

      } else {

        errorMessage =
          error.error?.message ||
          `HTTP Error: ${error.status}`;

      }

    }

    return throwError(() => new Error(errorMessage));

  }

}
