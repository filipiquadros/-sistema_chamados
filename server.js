import Fastify  from "fastify";
import { Pool } from "pg";
import cors from '@fastify/cors';

const sql = new Pool({
    user: "postgres",
    password: "1234",
    host: "localhost",
    port: 5432,
    database: "sistema_chamados"
})

const servidor = Fastify()

servidor.register(cors, {
    origin: '*'})

servidor.get("/usuarios", async () => {
    const result = await sql.query('SELECT * FROM usuario')
    return result.rows
})

servidor.post('/usuarios', async (request, reply) => {
    const nome = request.body.nome;
    const senha = request.body.senha;
    const email = request.body.email;
    
    if (!nome || !senha  || !email) {
        return reply.status(400).send({ error : 'Nome, senha, email são obrigatórios!'})
    }
    await sql.query('INSERT INTO usuario (nome, senha, email) VALUES ($1, $2, $3)',  [nome, senha, email]);
    reply.status(201).send({message: 'Usuario Cadastrado!'})
})

servidor.put('/usuarios/:id', async (request, reply) => {
    const body = request.body;
    const id = request.params.id;

    if (!body.nome || !body.senha || !body.email) {
        return reply.status(400).send({ error : 'Nome, senha, email são obrigatórios!'})
    } else if (!id) {
        return reply.status(400).send({ error : 'Faltou o ID!'})
    }

    const existe = await sql.query('SELECT * FROM usuario WHERE id = $1', [id])
    if (existe.rows.length === 0) {
        return reply.status(400).send({ error : 'Usuario Não Existe no Banco!'})
    }
    await sql.query('UPDATE usuario SET nome = $1, senha = $2, email = $3 WHERE id = $4', [body.nome, body.senha, body.email, id])
    return 'Usuario Alterado!';
})

servidor.delete('/usuarios/:id', async (request, reply) => {
    const id = request.params.id
    
    const existe = await sql.query('SELECT * FROM usuario WHERE id = $1', [id])
    if (existe.rows.length === 0) {
        reply.status(400).send({ error : 'Usuario Não Existe no Banco!'})
    }
    
    const resultado = await sql.query('DELETE FROM usuario WHERE id = $1', [id])
    reply.status(204)
    
})

servidor.post('/login', async (request, reply) => {
    const email = request.body.email;
    const senha = request.body.senha;
    if (!email || !senha) {
      return reply.status(400).send({ error : 'Email ou senha Invalidos!'})
    }
    const resultado = await sql.query('SELECT * FROM usuario WHERE email = $1 AND senha = $2', [email, senha])
    if (resultado.rows.length === 0) {
        return reply.status(400).send({ error : 'Email ou senha Invalidos!'})
    } else {
        reply.send({ message : 'Login realizado com sucesso!', usuario_id: resultado.rows[0].id })
    }
})

servidor.post('/chamados', async (request, reply) => {
    const { titulo, descricao, responsavel_id } = request.body;
    
    if (!titulo || !responsavel_id) {
        return reply.status(400).send({ error : 'Título e ID do responsável são obrigatórios!'})
    }

    await sql.query(
        'INSERT INTO chamado (titulo, descricao, responsavel_id) VALUES ($1, $2, $3)',
        [titulo, descricao, responsavel_id]
    );
    reply.status(201).send({ message: 'Chamado Criado!' })
})

servidor.get('/chamados', async (request, reply) => {
    const responsavel_id = request.query.responsavel_id;

    if (responsavel_id) {
        const result = await sql.query('SELECT * FROM chamado WHERE responsavel_id = $1', [responsavel_id]);
        return result.rows;
    }

    const result = await sql.query('SELECT * FROM chamado');
    return result.rows;
})

servidor.get('/chamados/:id', async (request, reply) => {
    const id = request.params.id;
    const result = await sql.query('SELECT * FROM chamado WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
        return reply.status(404).send({ error: 'Chamado não encontrado!' });
    }
    
    return result.rows[0];
})

servidor.put('/chamados/:id', async (request, reply) => {
    const id = request.params.id;
    const body = request.body;

    const existe = await sql.query('SELECT * FROM chamado WHERE id = $1', [id]);
    if (existe.rows.length === 0) {
        return reply.status(404).send({ error: 'Chamado não encontrado!' });
    }

    await sql.query(
        'UPDATE chamado SET titulo = $1, descricao = $2, responsavel_id = $3 WHERE id = $4',
        [body.titulo, body.descricao, body.responsavel_id, id]
    );
    
    reply.send({ message: 'Chamado Alterado com sucesso!' });
})

servidor.delete('/chamados/:id', async (request, reply) => {
    const id = request.params.id;
    
    const existe = await sql.query('SELECT * FROM chamado WHERE id = $1', [id]);
    if (existe.rows.length === 0) {
        return reply.status(404).send({ error: 'Chamado não encontrado!' });
    }
    
    await sql.query('DELETE FROM chamado WHERE id = $1', [id]);
    reply.status(204);
})

servidor.listen({port: 3000})