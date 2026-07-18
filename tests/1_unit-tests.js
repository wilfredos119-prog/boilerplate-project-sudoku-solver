const chai = require('chai');
const assert = chai.assert;

const Solver = require('../controllers/sudoku-solver.js');
const { puzzlesAndSolutions } = require('../controllers/puzzle-strings.js');

suite('Unit Tests', () => {
  const solver = new Solver();
  const validPuzzle = puzzlesAndSolutions[0][0];
  const validSolution = puzzlesAndSolutions[0][1];

  test('Logic handles a valid puzzle string of 81 characters', () => {
    assert.equal(solver.validate(validPuzzle), true);
  });

  test('Logic handles a puzzle string with invalid characters (not 1-9 or .)', () => {
    const invalidPuzzle = validPuzzle.replace('.', 'X');
    assert.equal(solver.validate(invalidPuzzle), 'Invalid characters in puzzle');
  });

  test('Logic handles a puzzle string that is not 81 characters in length', () => {
    const shortPuzzle = validPuzzle.slice(0, 80);
    assert.equal(
      solver.validate(shortPuzzle),
      'Expected puzzle to be 81 characters long'
    );
  });

  test('Logic handles a valid row placement', () => {
    // Only 3 is valid at A2 in the sample puzzle
    assert.isTrue(solver.checkRowPlacement(validPuzzle, 'A', '2', '3'));
  });

  test('Logic handles an invalid row placement', () => {
    // Row A already contains 1
    assert.isFalse(solver.checkRowPlacement(validPuzzle, 'A', '2', '1'));
  });

  test('Logic handles a valid column placement', () => {
    assert.isTrue(solver.checkColPlacement(validPuzzle, 'A', '2', '3'));
  });

  test('Logic handles an invalid column placement', () => {
    // Column 1 already has 1 at A1
    assert.isFalse(solver.checkColPlacement(validPuzzle, 'B', '1', '1'));
  });

  test('Logic handles a valid region (3x3 grid) placement', () => {
    assert.isTrue(solver.checkRegionPlacement(validPuzzle, 'A', '2', '3'));
  });

  test('Logic handles an invalid region (3x3 grid) placement', () => {
    // Top-left region already has 5
    assert.isFalse(solver.checkRegionPlacement(validPuzzle, 'A', '2', '5'));
  });

  test('Valid puzzle strings pass the solver', () => {
    const result = solver.solve(validPuzzle);
    assert.isString(result);
    assert.equal(result.length, 81);
    assert.notInclude(result, '.');
  });

  test('Invalid puzzle strings fail the solver', () => {
    const unsolvable =
      '115..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.';
    const result = solver.solve(unsolvable);
    assert.property(result, 'error');
    assert.equal(result.error, 'Puzzle cannot be solved');
  });

  test('Solver returns the expected solution for an incomplete puzzle', () => {
    assert.equal(solver.solve(validPuzzle), validSolution);
  });
});
