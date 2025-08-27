import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function Produto({ data, onDelete, onSelect, isSelected }) {
  return (
    <TouchableOpacity onPress={onSelect}>
      <View style={[styles.container, isSelected && styles.selected]}>
        <View style={styles.info}>
          <Text style={styles.nome}>{data.nome}</Text>
          <Text style={styles.quantidade}>Quantidade: {data.quantidade}</Text>
          <Text style={styles.id}>ID: {data.id}</Text>
        </View>
        <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
          <Text style={styles.deleteText}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginVertical: 4,
  },
  selected: {
    backgroundColor: '#e3f2fd',
    borderColor: '#2196f3',
  },
  info: {
    flex: 1,
  },
  nome: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  quantidade: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  id: {
    fontSize: 12,
    color: '#999',
  },
  deleteButton: {
    padding: 8,
    backgroundColor: '#ff4d4d',
    borderRadius: 4,
  },
  deleteText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
});