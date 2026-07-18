class SudokuSolver {
  validate(puzzleString) {
    if (/[^1-9.]/.test(puzzleString)) {
      return 'Invalid characters in puzzle';
    }
    if (puzzleString.length !== 81) {
      return 'Expected puzzle to be 81 characters long';
    }
    return true;
  }

  _toRowIndex(row) {
    if (typeof row === 'string' && /^[A-Ia-i]$/.test(row)) {
      return row.toUpperCase().charCodeAt(0) - 65;
    }
    return parseInt(row, 10);
  }

  _toColIndex(column) {
    const col = parseInt(column, 10);
    // Columns from API/tests are 1-9; internal grid uses 0-8
    return col >= 1 && col <= 9 ? col - 1 : col;
  }

  checkRowPlacement(puzzleString, row, column, value) {
    const rowIndex = this._toRowIndex(row);
    const colIndex = this._toColIndex(column);
    const val = value.toString();

    for (let c = 0; c < 9; c++) {
      if (c !== colIndex && puzzleString[rowIndex * 9 + c] === val) {
        return false;
      }
    }
    return true;
  }

  checkColPlacement(puzzleString, row, column, value) {
    const rowIndex = this._toRowIndex(row);
    const colIndex = this._toColIndex(column);
    const val = value.toString();

    for (let r = 0; r < 9; r++) {
      if (r !== rowIndex && puzzleString[r * 9 + colIndex] === val) {
        return false;
      }
    }
    return true;
  }

  checkRegionPlacement(puzzleString, row, column, value) {
    const rowIndex = this._toRowIndex(row);
    const colIndex = this._toColIndex(column);
    const val = value.toString();
    const startRow = Math.floor(rowIndex / 3) * 3;
    const startCol = Math.floor(colIndex / 3) * 3;

    for (let r = startRow; r < startRow + 3; r++) {
      for (let c = startCol; c < startCol + 3; c++) {
        if ((r !== rowIndex || c !== colIndex) && puzzleString[r * 9 + c] === val) {
          return false;
        }
      }
    }
    return true;
  }

  _hasConflicts(puzzleString) {
    for (let i = 0; i < 81; i++) {
      const value = puzzleString[i];
      if (value === '.') continue;
      const row = Math.floor(i / 9);
      const col = i % 9;
      if (
        !this.checkRowPlacement(puzzleString, row, col + 1, value) ||
        !this.checkColPlacement(puzzleString, row, col + 1, value) ||
        !this.checkRegionPlacement(puzzleString, row, col + 1, value)
      ) {
        return true;
      }
    }
    return false;
  }

  solve(puzzleString) {
    const validation = this.validate(puzzleString);
    if (validation !== true) {
      return { error: validation };
    }

    if (this._hasConflicts(puzzleString)) {
      return { error: 'Puzzle cannot be solved' };
    }

    const board = puzzleString.split('');

    const findEmpty = () => {
      for (let i = 0; i < 81; i++) {
        if (board[i] === '.') return i;
      }
      return -1;
    };

    const solveRecursive = () => {
      const emptyIndex = findEmpty();
      if (emptyIndex === -1) return true;

      const row = Math.floor(emptyIndex / 9);
      const col = emptyIndex % 9;
      const current = board.join('');

      for (let num = 1; num <= 9; num++) {
        const value = String(num);
        if (
          this.checkRowPlacement(current, row, col + 1, value) &&
          this.checkColPlacement(current, row, col + 1, value) &&
          this.checkRegionPlacement(current, row, col + 1, value)
        ) {
          board[emptyIndex] = value;
          if (solveRecursive()) return true;
          board[emptyIndex] = '.';
        }
      }
      return false;
    };

    if (!solveRecursive()) {
      return { error: 'Puzzle cannot be solved' };
    }

    return board.join('');
  }
}

module.exports = SudokuSolver;
