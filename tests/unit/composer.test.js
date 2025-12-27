import { describe, it } from 'node:test';
import assert from 'node:assert';
import { SVGComposer } from '../../src/modules/composer.js';

describe('SVG Composer', () => {
  it('should add fragments', () => {
    const composer = new SVGComposer();
    
    composer.addFragment({
      id: 'test1',
      svg: '<rect x="0" y="0" width="100" height="100" />',
      position: { x: 0, y: 0, width: 100, height: 100 }
    });
    
    assert.strictEqual(composer.fragments.length, 1);
  });

  it('should calculate canvas size', () => {
    const composer = new SVGComposer();
    
    composer.addFragment({
      id: 'test1',
      svg: '<rect />',
      position: { x: 0, y: 0, width: 200, height: 150 }
    });
    
    composer.addFragment({
      id: 'test2',
      svg: '<rect />',
      position: { x: 250, y: 200, width: 100, height: 100 }
    });
    
    const { width, height } = composer.calculateCanvasSize();
    assert.ok(width >= 350);
    assert.ok(height >= 300);
  });

  it('should compose SVG with structure', () => {
    const composer = new SVGComposer();
    
    composer.addFragment({
      id: 'region1',
      svg: '<rect x="0" y="0" width="100" height="100" />',
      position: { x: 0, y: 0, width: 100, height: 100 }
    });
    
    const structure = {
      globalBackground: { colors: ['#ffffff'] },
      connections: []
    };
    
    const svg = composer.compose(structure);
    assert.ok(svg.includes('<?xml'));
    assert.ok(svg.includes('<svg'));
    assert.ok(svg.includes('<rect'));
  });

  it('should reset state', () => {
    const composer = new SVGComposer();
    composer.addFragment({ id: 'test', svg: '<rect />', position: { x: 0, y: 0, width: 100, height: 100 } });
    
    composer.reset();
    assert.strictEqual(composer.fragments.length, 0);
  });
});
