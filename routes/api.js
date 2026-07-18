'use strict';

const SudokuSolver = require('../controllers/sudoku-solver.js');

module.exports = function (app) {
  let solver = new SudokuSolver();

  app.route('/api/check').post((req, res) => {
    const { puzzle, coordinate, value } = req.body;

    if (
      puzzle === undefined ||
      coordinate === undefined ||
      value === undefined ||
      puzzle === '' ||
      coordinate === '' ||
      value === ''
    ) {
      return res.json({ error: 'Required field(s) missing' });
    }

    const validation = solver.validate(puzzle);
    if (validation !== true) {
      return res.json({ error: validation });
    }

    if (!/^[A-Ia-i][1-9]$/.test(coordinate)) {
      return res.json({ error: 'Invalid coordinate' });
    }

    if (!/^[1-9]$/.test(String(value))) {
      return res.json({ error: 'Invalid value' });
    }

    const row = coordinate[0].toUpperCase();
    const column = coordinate[1];
    const conflicts = [];

    if (!solver.checkRowPlacement(puzzle, row, column, value)) {
      conflicts.push('row');
    }
    if (!solver.checkColPlacement(puzzle, row, column, value)) {
      conflicts.push('column');
    }
    if (!solver.checkRegionPlacement(puzzle, row, column, value)) {
      conflicts.push('region');
    }

    if (conflicts.length > 0) {
      return res.json({ valid: false, conflict: conflicts });
    }

    return res.json({ valid: true });
  });

  app.route('/api/solve').post((req, res) => {
    const { puzzle } = req.body;

    if (puzzle === undefined || puzzle === '') {
      return res.json({ error: 'Required field missing' });
    }

    const result = solver.solve(puzzle);

    if (typeof result === 'object' && result.error) {
      return res.json({ error: result.error });
    }

    return res.json({ solution: result });
  });
};
