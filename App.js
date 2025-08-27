import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Text, TextInput, Button, Alert, FlatList } from 'react-native';
import { useEffect, useState } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import Produto from './components/Produto';
import { IniciarBD } from './databases/iniciarBD';

// Hook personalizado para o banco de dados
function usarBD() {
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

// Componente principal
function GerenciadorProdutos() {
  const [nome, setNome] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [pesquisa, setPesquisa] = useState('');
  const [produtos, setProdutos] = useState([]);
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);
  const [carregando, setCarregando] = useState(false);

  const produtosBD = usarBD();

  async function criarProduto() {
    if (!nome.trim()) {
      return Alert.alert('Erro', 'O nome do produto é obrigatório!');
    }
    
    if (isNaN(quantidade) || !quantidade.trim() || parseInt(quantidade) <= 0) {
      return Alert.alert('Erro', 'A quantidade precisa ser um número válido maior que zero!');
    }
    
    setCarregando(true);
    try {
      const item = await produtosBD.create({
        nome: nome.trim(),
        quantidade: parseInt(quantidade),
      });
      Alert.alert('Sucesso', `Produto cadastrado com o ID: ${item.idProduto}`);
      limparCampos();
      listarProdutos();
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível cadastrar o produto.');
    } finally {
      setCarregando(false);
    }
  }

  async function atualizarProduto() {
    if (!produtoSelecionado) return;
    
    if (!nome.trim()) {
      return Alert.alert('Erro', 'O nome do produto é obrigatório!');
    }
    
    if (isNaN(quantidade) || !quantidade.trim() || parseInt(quantidade) <= 0) {
      return Alert.alert('Erro', 'A quantidade precisa ser um número válido maior que zero!');
    }
    
    setCarregando(true);
    try {
      await produtosBD.update(produtoSelecionado.id, {
        nome: nome.trim(),
        quantidade: parseInt(quantidade),
      });
      Alert.alert('Sucesso', 'Produto atualizado com sucesso!');
      limparCampos();
      listarProdutos();
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível atualizar o produto.');
    } finally {
      setCarregando(false);
    }
  }

  function limparCampos() {
    setNome('');
    setQuantidade('');
    setProdutoSelecionado(null);
  }

  function selecionarProduto(produto) {
    setProdutoSelecionado(produto);
    setNome(produto.nome);
    setQuantidade(produto.quantidade.toString());
  }

  async function listarProdutos() {
    try {
      const resultado = await produtosBD.read(pesquisa);
      setProdutos(resultado);
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
    }
  }

  useEffect(() => {
    listarProdutos();
  }, [pesquisa]);

  const excluirProduto = async (id) => {
    Alert.alert(
      "Confirmar exclusão",
      "Tem certeza que deseja excluir este produto?",
      [
        {
          text: "Cancelar",
          style: "cancel"
        },
        { 
          text: "Excluir", 
          onPress: async () => {
            try {
              await produtosBD.remove(id);
              if (produtoSelecionado && produtoSelecionado.id === id) {
                limparCampos();
              }
              await listarProdutos();
              Alert.alert('Sucesso', 'Produto excluído com sucesso!');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir o produto.');
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}> Gerenciador de Produtos</Text>
      
      <Text style={styles.label}>Nome do Produto</Text>
      <TextInput 
        style={styles.input} 
        placeholder="Digite o nome do produto" 
        onChangeText={setNome} 
        value={nome} 
      />
      
      <Text style={styles.label}>Quantidade</Text>
      <TextInput 
        style={styles.input} 
        placeholder="Digite a quantidade" 
        onChangeText={setQuantidade} 
        value={quantidade}
        keyboardType="numeric"
      />
      
      <View style={styles.botoesContainer}>
        <Button 
          title={produtoSelecionado ? "Atualizar" : "Cadastrar"} 
          onPress={produtoSelecionado ? atualizarProduto : criarProduto} 
          disabled={carregando}
        />
        {produtoSelecionado && (
          <Button title="Cancelar" onPress={limparCampos} color="#999" />
        )}
      </View>

      <Text style={styles.label}>Pesquisar Produtos</Text>
      <TextInput 
        style={styles.input} 
        placeholder="Digite para pesquisar" 
        onChangeText={setPesquisa} 
        value={pesquisa}
      />
      
      <Text style={styles.subtitle}>
        {produtos.length} {produtos.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
      </Text>
      
      <FlatList
        style={styles.lista}
        data={produtos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Produto 
            data={item} 
            onDelete={() => excluirProduto(item.id)}
            onSelect={() => selecionarProduto(item)}
            isSelected={produtoSelecionado?.id === item.id}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>Nenhum produto encontrado</Text>
        }
      />
    </View>
  );
}

// Componente principal que envolve com SQLiteProvider
export default function App() {
  return (
    <SQLiteProvider
      databaseName="meusDados.db"
      onInit={IniciarBD}
      options={{
        enableChangeListener: true,
      }}
    >
      <StatusBar style="auto" />
      <GerenciadorProdutos />
    </SQLiteProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
    marginTop: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
    color: '#333',
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#ccc",
    paddingHorizontal: 16,
    marginBottom: 15,
    backgroundColor: '#fafafa',
  },
  lista: {
    flex: 1,
    marginTop: 10,
  },
  botoesContainer: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    marginVertical: 15,
  },
  empty: {
    textAlign: 'center',
    marginTop: 20,
    color: '#999',
    fontSize: 16,
  },
});