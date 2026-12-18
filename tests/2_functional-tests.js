const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

const req = () => chai.request(server);
const FAKE_ID = '5f665eb46e296f6b9b6a504d';
const addBook = async (title = 'Test Book') =>
  (await req().post('/api/books').send({ title })).body;

suite('Functional Tests', function () {
  suite('Routing tests', function () {

    suite('POST /api/books with title => create book object/expect book object', function () {
      test('Test POST /api/books with title', async () => {
        const res = await req().post('/api/books').send({ title: 'Dune' });
        assert.equal(res.status, 200);
        assert.equal(res.body.title, 'Dune');
        assert.property(res.body, '_id');
      });

      test('Test POST /api/books with no title given', async () => {
        const res = await req().post('/api/books').send({});
        assert.equal(res.text, 'missing required field title');
      });
    });

    suite('GET /api/books => array of books', function () {
      test('Test GET /api/books', async () => {
        await addBook();
        const res = await req().get('/api/books');
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        assert.isAtLeast(res.body.length, 1);
        assert.property(res.body[0], 'commentcount');
        assert.property(res.body[0], 'title');
        assert.property(res.body[0], '_id');
      });
    });

    suite('GET /api/books/[id] => book object with [id]', function () {
      test('Test GET /api/books/[id] with id not in db', async () => {
        const res = await req().get('/api/books/' + FAKE_ID);
        assert.equal(res.text, 'no book exists');
      });

      test('Test GET /api/books/[id] with valid id in db', async () => {
        const book = await addBook('Valid Book');
        const res = await req().get('/api/books/' + book._id);
        assert.equal(res.body._id, book._id);
        assert.equal(res.body.title, 'Valid Book');
        assert.isArray(res.body.comments);
        assert.equal(res.body.comments.length, 0);
      });
    });

    suite('POST /api/books/[id] => add comment/expect book object with id', function () {
      test('Test POST /api/books/[id] with comment', async () => {
        const book = await addBook();
        const res = await req().post('/api/books/' + book._id).send({ comment: 'Great read' });
        assert.equal(res.body._id, book._id);
        assert.deepEqual(res.body.comments, ['Great read']);
      });

      test('Test POST /api/books/[id] without comment field', async () => {
        const book = await addBook();
        const res = await req().post('/api/books/' + book._id).send({});
        assert.equal(res.text, 'missing required field comment');
      });

      test('Test POST /api/books/[id] with comment, id not in db', async () => {
        const res = await req().post('/api/books/' + FAKE_ID).send({ comment: 'Hello' });
        assert.equal(res.text, 'no book exists');
      });
    });

    suite('DELETE /api/books/[id] => delete book object id', function () {
      test('Test DELETE /api/books/[id] with valid id in db', async () => {
        const book = await addBook();
        const res = await req().delete('/api/books/' + book._id);
        assert.equal(res.text, 'delete successful');
      });

      test('Test DELETE /api/books/[id] with id not in db', async () => {
        const res = await req().delete('/api/books/' + FAKE_ID);
        assert.equal(res.text, 'no book exists');
      });
    });
  });
});
