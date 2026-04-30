import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // Necesario para formularios
import { PostService } from '../../services/post.service';
import { Post } from '../../models/post';

@Component({
  selector: 'app-post-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './post-form.component.html',
  styleUrls: ['./post-form.component.css']
})
export class PostFormComponent {
  constructor(private postService: PostService) {}

  publicar(titulo: string, autor: string, contenido: string) {
    if (!titulo || !autor || !contenido) {
      alert('Por favor, llena todos los campos');
      return;
    }

    const nuevoPost: Post = {
      title: titulo,
      author: autor,
      body: contenido,
      date: new Date().toISOString()
    };

    this.postService.createPost(nuevoPost).subscribe({
      next: () => {
        alert('¡Post creado con éxito!');
        window.location.reload(); // Recarga para que aparezca en la lista
      },
      error: (err) => console.error('Error al publicar:', err)
    });
  }
}
