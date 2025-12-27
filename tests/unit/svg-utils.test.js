import { describe, it } from 'node:test';
import assert from 'node:assert';
import { createSVGDocument, createArrow, mergeSVGFragments } from '../../src/utils/svg.js';

describe('SVG Utils', () => {
  it('should create SVG document', () => {
    const content = '<rect x="0" y="0" width="100" height="100" />';
    const svg = createSVGDocument(content, 800, 600);
    
    assert.ok(svg.includes('<?xml'));
    assert.ok(svg.includes('<svg'));
    assert.ok(svg.includes('viewBox="0 0 800 600"'));
    assert.ok(svg.includes(content));
  });

  it('should create straight arrow', () => {
    const arrow = createArrow(10, 10, 100, 100, 'Test Arrow', 'straight');
    
    assert.ok(arrow.includes('<line'));
    assert.ok(arrow.includes('x1="10"'));
    assert.ok(arrow.includes('y1="10"'));
    assert.ok(arrow.includes('x2="100"'));
    assert.ok(arrow.includes('y2="100"'));
    assert.ok(arrow.includes('Test Arrow'));
  });

  it('should create curved arrow', () => {
    const arrow = createArrow(10, 10, 100, 100, 'Curved', 'curved');
    
    assert.ok(arrow.includes('<path'));
    assert.ok(arrow.includes('Curved'));
  });

  it('should merge SVG fragments horizontally', () => {
    const fragments = [
      '<rect x="0" y="0" width="50" height="50" />',
      '<circle cx="25" cy="25" r="20" />'
    ];
    
    const merged = mergeSVGFragments(fragments, 'horizontal');
    assert.ok(merged.includes('transform="translate(0, 0)"'));
    assert.ok(merged.includes('transform="translate(200, 0)"'));
  });
});
