const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const commentsDirectory = path.join(__dirname, 'comments');

// Asegurar carpeta de comentarios
if (!fs.existsSync(commentsDirectory)) fs.mkdirSync(commentsDirectory);

// HEALTH CHECK
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'online', 
        service: 'Comments Microservice',
        timestamp: new Date().toISOString()
    });
});

// GUARDAR COMENTARIOS EN MARKDOWN
app.post('/api/comments/:slug', (req, res) => {
    const { slug } = req.params;
    const { author, text } = req.body;

    const filePath = path.join(commentsDirectory, `${slug}.md`);

    // FORMATO DE FECHA PERSONALIZADO
    const now = new Date();
    const formattedDate = `${now.getDate()}/${now.getMonth() + 1} ${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;

    const newComment = `
---
author: ${author}
date: ${formattedDate}
---

${text}
`;

    try {
        fs.appendFileSync(filePath, newComment);
        res.status(201).json({ message: 'Comentario guardado en Markdown' });
    } catch (error) {
        res.status(500).json({ error: 'Error en Microservicio de Comentarios' });
    }
});

// START SERVER
app.listen(3001, () => {
    console.log(`-----------------------------------------`);
    console.log(`MICROSERVICIO DE COMENTARIOS ACTIVO`);
});