const { Pool } = require('pg');

const config = {
    user: 'postgres', // Cambiar por usuario local de PostgreSQL
    host: 'localhost',
    database: 'bancoloc', // Cambiar por nombre de base de datos local de PostgreSQL
    password: 'postgres', // Cambiar por pw local de PostgreSQL
    port: 5432,
};

const pool = new Pool(config);

module.exports = {
    pool
};