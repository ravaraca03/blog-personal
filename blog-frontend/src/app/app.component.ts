import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common'; // Necesario para [class.online]
import { PostListComponent } from './components/post-list/post-list.component';
import { PostFormComponent } from './components/post-form/post-form.component';
import { PostService } from './services/post.service';
import { interval, startWith, switchMap } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  // Agregamos CommonModule para poder usar las clases dinámicas en el HTML
  imports: [CommonModule, PostListComponent, PostFormComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  // Variables de estado para los indicadores
  postsStatus = false;
  commentsStatus = false;

  constructor(private postService: PostService) {}

  ngOnInit(): void {
    // Sistema de monitoreo: Verifica cada 10 segundos
    interval(10000)
      .pipe(
        startWith(0), // Ejecuta inmediatamente al cargar
      )
      .subscribe(() => {
        this.verificarSaludSistemas();
      });
  }

  verificarSaludSistemas(): void {
    // Verificamos Microservicio de Posts (3000)
    this.postService.checkHealth('http://localhost:3000/api').subscribe(
      status => this.postsStatus = status
    );

    // Verificamos Microservicio de Comentarios (3001)
    this.postService.checkHealth('http://localhost:3001/api').subscribe(
      status => this.commentsStatus = status
    );
  }
}