'use strict';
const express = require('express');
const crypto = require('crypto');

module.exports = function (app) {
  // Safe to add even if server.js already parses bodies
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  let books = []; // [{ _id, title, comments: [] }]
  const find = (id) => books.find((b) => b._id === id);

  app.route('/api/books')

    .get(function (req, res) {
      res.json(books.map((b) => ({
        _id: b._id,
        title: b.title,
        commentcount: b.comments.length
      })));
    })

    .post(function (req, res) {
      const title = req.body.title;
      if (!title) return res.send('missing required field title');
      const book = { _id: crypto.randomBytes(12).toString('hex'), title, comments: [] };
      books.push(book);
      res.json({ _id: book._id, title: book.title });
    })

    .delete(function (req, res) {
      books = [];
      res.send('complete delete successful');
    });

  app.route('/api/books/:id')

    .get(function (req, res) {
      const book = find(req.params.id);
      if (!book) return res.send('no book exists');
      res.json({ _id: book._id, title: book.title, comments: book.comments });
    })

    .post(function (req, res) {
      const comment = req.body.comment;
      if (!comment) return res.send('missing required field comment');
      const book = find(req.params.id);
      if (!book) return res.send('no book exists');
      book.comments.push(comment);
      res.json({ _id: book._id, title: book.title, comments: book.comments });
    })

    .delete(function (req, res) {
      const book = find(req.params.id);
      if (!book) return res.send('no book exists');
      books = books.filter((b) => b._id !== req.params.id);
      res.send('delete successful');
    });
};
