import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PostService } from '../../services/post.service';
import { Post, BlogComment } from '../../models/post';

@Component({
  selector: 'app-post-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './post-list.component.html',
  styleUrls: ['./post-list.component.css']
})
export class PostListComponent implements OnInit {
  posts: Post[] = [];

  constructor(private postService: PostService) { }

  ngOnInit(): void {
    this.cargarPosts();
  }

  // Capa de Presentación: Obtener posts desde el Microservicio 3000
  cargarPosts(): void {
    this.postService.getPosts().subscribe({
      next: (data) => this.posts = data,
      error: (err) => console.error('Error al cargar contenido desde el Microservicio de Posts:', err)
    });
  }

  /**
   * Lógica de Interacción:
   * Envía los datos al Microservicio de Comentarios (Puerto 3001)
   */
  guardarComentario(post: Post, autor: string, texto: string): void {
    if (!autor.trim() || !texto.trim()) return;

    const nuevoComentario: BlogComment = {
      author: autor,
      text: texto,
      date: new Date().toISOString()
    };

    // Aseguramos un slug limpio para la persistencia en archivos JSON
    const slug = post.slug || post.title.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]/g, '');

    // El servicio ahora redirige esta petición al puerto 3001
    this.postService.addComment(slug, nuevoComentario).subscribe({
      next: () => {
        console.log('Interacción procesada por Microservicio de Comentarios');
        this.cargarPosts(); // Refrescamos la vista general
      },
      error: (err) => {
        console.error('El Microservicio de Comentarios no responde, pero el blog sigue activo:', err);
      }
    });
  }
}
