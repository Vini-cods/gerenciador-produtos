import { useSQLiteContext } from 'expo-sqlite';

export function usarBD() {
  const db = useSQLiteContext();

  const create = async (dados) => {
    try {
      const result = await db.runAsync(
        "INSERT INTO produtos (nome, quantidade) VALUES (?, ?)",
        dados.nome, dados.quantidade
      );
      return { idProduto: result.lastInsertRowId.toString() };
    } catch (error) {
      console.error("Erro ao criar produto:", error);
      throw error;
    }
  };

  const read = async (nome = '') => {
    try {
      const produtos = await db.getAllAsync(
        "SELECT * FROM produtos WHERE nome LIKE ? ORDER BY nome",
        `%${nome}%`
      );
      return produtos;
    } catch (error) {
      console.error("Erro ao ler produtos:", error);
      throw error;
    }
  };

  const update = async (id, dados) => {
    try {
      await db.runAsync(
        "UPDATE produtos SET nome = ?, quantidade = ? WHERE id = ?",
        dados.nome, dados.quantidade, id
      );
    } catch (error) {
      console.error("Erro ao atualizar produto:", error);
      throw error;
    }
  };

  const remove = async (id) => {
    try {
      await db.runAsync("DELETE FROM produtos WHERE id = ?", id);
    } catch (error) {
      console.error("Erro ao excluir produto:", error);
      throw error;
    }
  };

  return { create, read, update, remove };
}