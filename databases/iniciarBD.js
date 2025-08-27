export async function IniciarBD(db) {
  // Primeiro, dropar a tabela se existir (para desenvolvimento)
  await db.execAsync(`DROP TABLE IF EXISTS produtos;`);
  
  // Criar a tabela
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS produtos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      quantidade INTEGER NOT NULL
    );
  `);
  
  // Inserir dados de exemplo
  await db.execAsync(`
    INSERT INTO produtos (nome, quantidade) VALUES 
      ('Produto Exemplo 1', 10),
      ('Produto Exemplo 2', 5),
      ('Produto Exemplo 3', 20),
      ('Celular Samsung', 8),
      ('Notebook Dell', 3),
      ('Teclado Mecânico', 15);
  `);
  
  console.log('Banco de dados inicializado com sucesso!');
}