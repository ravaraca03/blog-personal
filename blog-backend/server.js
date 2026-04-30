const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

const app = express();
app.use(cors());
app.use(express.json());

const postsDirectory = path.join(__dirname, 'posts');
const commentsDirectory = path.join(__dirname, 'comments');

if (!fs.existsSync(postsDirectory)) fs.mkdirSync(postsDirectory);
if (!fs.existsSync(commentsDirectory)) fs.mkdirSync(commentsDirectory);

app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'online', 
        service: 'Posts Microservice',
        timestamp: new Date().toISOString()
    });
});

function parseComments(mdContent) {
    const blocks = mdContent.split('---').filter(b => b.trim() !== '');

    return blocks.map(block => {
        const lines = block.trim().split('\n');

        const author = lines.find(l => l.startsWith('author:'))?.replace('author:', '').trim() || '';
        const date = lines.find(l => l.startsWith('date:'))?.replace('date:', '').trim() || '';

        const textIndex = lines.findIndex(l => l.trim() === '');
        const text = lines.slice(textIndex + 1).join('\n').trim();

        return { author, date, text };
    });
}

// 1. OBTENER TODOS LOS POSTS
app.get('/api/posts', (req, res) => {
    try {
        const filenames = fs.readdirSync(postsDirectory);
        const posts = filenames.map(filename => {
            const postPath = path.join(postsDirectory, filename);
            const fileContent = fs.readFileSync(postPath, 'utf-8');
            const { data, content } = matter(fileContent);
            const slug = filename.replace('.md', '');

            const commentPath = path.join(commentsDirectory, `${slug}.md`);
            let comments = [];
            if (fs.existsSync(commentPath)) {
            const mdContent = fs.readFileSync(commentPath, 'utf-8');
            comments = parseComments(mdContent);
        }
            
            return { ...data, slug, body: content, comments };
        });
        posts.sort((a, b) => new Date(b.date) - new Date(a.date));
        res.json(posts);
    } catch (error) {
        res.status(500).json({ error: 'Error al leer los posts' });
    }
});

// 2. CREAR NUEVO POST
app.post('/api/posts', (req, res) => {
    const { title, author, body, date } = req.body;

    const slug = title.toLowerCase()
        .replace(/ /g, '-')
        .replace(/[^\w-]/g, '');

    const filePath = path.join(postsDirectory, `${slug}.md`);

    const fileContent = `---
title: ${title}
date: ${date || new Date().toISOString()}
author: ${author}
---
${body}`;

    try {
        fs.writeFileSync(filePath, fileContent);
        res.status(201).json({ message: 'Post creado en Microservicio 3000', slug });
    } catch (error) {
        res.status(500).json({ error: 'Error en Microservicio de Posts' });
    }
});

app.listen(3000, () => {
    console.log(`MICROSERVICIO DE POSTS ACTIVO`);
});