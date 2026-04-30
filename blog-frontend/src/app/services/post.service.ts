import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs'; // 'of' se importa desde 'rxjs'
import { map, catchError } from 'rxjs/operators'; // 'map' y 'catchError' desde 'rxjs/operators'
import { Post, BlogComment } from '../models/post';

@Injectable({ providedIn: 'root' })
export class PostService {
  // MICROSERVICIO 1: Gestión de contenido y posts (Puerto 3000)
  private postsApi = 'http://localhost:3000/api/posts';

  // MICROSERVICIO 2: Gestión de interacción y comentarios (Puerto 3001)
  private commentsApi = 'http://localhost:3001/api/comments';

  constructor(private http: HttpClient) {}

  // Capa de Datos: Obtener todas las publicaciones
  getPosts(): Observable<Post[]> {
    return this.http.get<Post[]>(this.postsApi);
  }

  // Capa de Negocio: Crear una nueva publicación
  createPost(post: Post): Observable<any> {
    return this.http.post(this.postsApi, post);
  }
  // Capa de Negocio: Agregar un comentario a una publicación

  addComment(slug: string, comment: BlogComment): Observable<any> {
    return this.http.post(`${this.commentsApi}/${slug}`, comment);
  }
  checkHealth(url: string): Observable<boolean> {
    return this.http.get(`${url}/health`).pipe(
      map(() => true), // Si responde, el servicio está ONLINE
      catchError(() => of(false)) // Si hay error, está OFFLINE
    );
  }

}
