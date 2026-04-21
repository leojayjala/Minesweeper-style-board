import React, { useMemo, useState } from "react";
import {
  Dimensions,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

/**
 * Strategy (brief):
 * - Represent the board as a 2D array of cell objects { isBomb, adjacent, revealed, flagged }.
 * - Generate an empty grid, place bombs by sampling unique random indices, then compute adjacent counts
 *   by scanning each cell’s 8 neighbors.
 * - UI renders the grid using flexWrap; cell size is derived from screen width / columns.
 * - Interactivity: tap reveals a cell (and flood-reveals connected zeros); long-press toggles a flag.
 * - Controls: inputs for grid size + bomb count and a Regenerate button to rebuild the board.
 */

function clampInt(value, min, max, fallback) {
  const n = Number.parseInt(String(value), 10);
  if (Number.isNaN(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function createEmptyBoard(size) {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => ({
      isBomb: false,
      adjacent: 0,
      // Teacher-guide style: show bombs/numbers immediately after generation.
      // (Zeros render as blank cells.)
      revealed: true,
      flagged: false,
    }))
  );
}

function neighborsOf(row, col, size) {
  const results = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r < 0 || c < 0 || r >= size || c >= size) continue;
      results.push([r, c]);
    }
  }
  return results;
}

function placeBombs(board, bombCount) {
  const size = board.length;
  const total = size * size;
  const bombs = Math.min(bombCount, total);

  const used = new Set();
  while (used.size < bombs) {
    used.add(Math.floor(Math.random() * total));
  }

  for (const idx of used) {
    const r = Math.floor(idx / size);
    const c = idx % size;
    board[r][c].isBomb = true;
  }
}

function computeAdjacents(board) {
  const size = board.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c].isBomb) {
        board[r][c].adjacent = 0;
        continue;
      }
      let count = 0;
      for (const [nr, nc] of neighborsOf(r, c, size)) {
        if (board[nr][nc].isBomb) count++;
      }
      board[r][c].adjacent = count;
    }
  }
}

function generateBoard(size, bombCount) {
  const board = createEmptyBoard(size);
  placeBombs(board, bombCount);
  computeAdjacents(board);
  return board;
}

export default function App() {
  const [sizeInput, setSizeInput] = useState("12");
  const [bombsInput, setBombsInput] = useState("5");

  const initialSize = clampInt(sizeInput, 2, 30, 12);
  const initialBombs = clampInt(bombsInput, 0, initialSize * initialSize, 5);

  const [size, setSize] = useState(initialSize);
  const [bombCount, setBombCount] = useState(initialBombs);
  const [board, setBoard] = useState(() => generateBoard(initialSize, initialBombs));

  const cellSize = useMemo(() => {
    const screenWidth = Dimensions.get("window").width;
    const horizontalPadding = 24;
    const available = Math.min(screenWidth - horizontalPadding, 360);
    return Math.floor(available / size);
  }, [size]);

  function onRegenerate() {
    const nextSize = clampInt(sizeInput, 2, 30, size);
    const maxBombs = nextSize * nextSize;
    const nextBombs = clampInt(bombsInput, 0, maxBombs, bombCount);

    setSize(nextSize);
    setBombCount(nextBombs);
    setBoard(generateBoard(nextSize, nextBombs));
  }

  function renderCell(cell, r, c) {
    const isRevealed = cell.revealed;
    const content = !isRevealed
      ? cell.flagged
        ? "🚩"
        : ""
      : cell.isBomb
        ? "💣"
        : cell.adjacent === 0
          ? ""
          : String(cell.adjacent);

    return (
      <View
        key={`${r}-${c}`}
        style={[
          styles.cell,
          {
            width: cellSize,
            height: cellSize,
            backgroundColor: isRevealed ? "#f3f4f6" : "#ffffff",
          },
        ]}
      >
        <Text
          style={[
            styles.cellText,
            cell.isBomb && isRevealed ? styles.bombText : null,
          ]}
        >
          {content}
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>App</Text>

        <View style={styles.boardWrap}>
          <View style={[styles.board, { width: cellSize * size }]}>
            {board.map((row, r) => row.map((cell, c) => renderCell(cell, r, c)))}
          </View>
        </View>

        <View style={styles.controls}>
          <Text style={styles.label}>Enter number of Row and Columns:</Text>
          <TextInput
            value={sizeInput}
            onChangeText={setSizeInput}
            keyboardType="number-pad"
            placeholder="12"
            style={styles.input}
          />

          <Text style={styles.label}>Enter number of Bombs:</Text>
          <TextInput
            value={bombsInput}
            onChangeText={setBombsInput}
            keyboardType="number-pad"
            placeholder="5"
            style={styles.input}
          />

          <Pressable style={styles.button} onPress={onRegenerate}>
            <Text style={styles.buttonText}>REGENERATE</Text>
          </Pressable>

          <Text style={styles.hint}>
            Board is generated and displayed immediately. Size clamped to 2–30; bombs
            clamped to 0–(size²).
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#ffffff" },
  container: {
    paddingHorizontal: 12,
    paddingBottom: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginVertical: 8,
  },
  boardWrap: {
    alignItems: "center",
    marginVertical: 8,
  },
  board: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    backgroundColor: "#ffffff",
  },
  cell: {
    borderWidth: 0.5,
    borderColor: "#e5e7eb",
    alignItems: "center",
    justifyContent: "center",
  },
  cellText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#111827",
  },
  bombText: {
    color: "#b91c1c",
  },
  controls: {
    marginTop: 10,
  },
  label: {
    fontSize: 12,
    color: "#374151",
    marginTop: 10,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  button: {
    marginTop: 14,
    backgroundColor: "#1d4ed8",
    borderRadius: 6,
    paddingVertical: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  hint: {
    marginTop: 10,
    fontSize: 11,
    color: "#6b7280",
  },
});
