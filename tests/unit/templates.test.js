import { describe, it } from 'node:test';
import assert from 'node:assert';
import { RoundedRectBox, DashedContainer, Circle } from '../../src/templates/flat.js';
import { Cuboid, Cylinder, LayeredBlock } from '../../src/templates/3d.js';

describe('Flat Templates', () => {
  it('should render RoundedRectBox', () => {
    const box = new RoundedRectBox({
      x: 10,
      y: 20,
      width: 100,
      height: 60,
      label: 'Test Box'
    });
    
    const svg = box.render();
    assert.ok(svg.includes('<rect'));
    assert.ok(svg.includes('Test Box'));
    assert.ok(svg.includes('x="10"'));
  });

  it('should render DashedContainer', () => {
    const container = new DashedContainer({
      x: 0,
      y: 0,
      width: 200,
      height: 150,
      label: 'Container'
    });
    
    const svg = container.render();
    assert.ok(svg.includes('stroke-dasharray'));
    assert.ok(svg.includes('Container'));
  });

  it('should render Circle', () => {
    const circle = new Circle({
      cx: 50,
      cy: 50,
      r: 30,
      label: 'Circle'
    });
    
    const svg = circle.render();
    assert.ok(svg.includes('<circle'));
    assert.ok(svg.includes('cx="50"'));
    assert.ok(svg.includes('Circle'));
  });
});

describe('3D Templates', () => {
  it('should render Cuboid', () => {
    const cuboid = new Cuboid({
      x: 10,
      y: 10,
      width: 80,
      height: 60,
      depth: 20,
      label: 'Cuboid'
    });
    
    const svg = cuboid.render();
    assert.ok(svg.includes('<path'));
    assert.ok(svg.includes('Cuboid'));
  });

  it('should render Cylinder', () => {
    const cylinder = new Cylinder({
      x: 10,
      y: 10,
      width: 60,
      height: 100,
      label: 'Cylinder'
    });
    
    const svg = cylinder.render();
    assert.ok(svg.includes('<ellipse'));
    assert.ok(svg.includes('Cylinder'));
  });

  it('should render LayeredBlock', () => {
    const block = new LayeredBlock({
      x: 10,
      y: 10,
      width: 100,
      layers: 3,
      labels: ['Layer 1', 'Layer 2', 'Layer 3']
    });
    
    const svg = block.render();
    assert.ok(svg.includes('Layer 1'));
    assert.ok(svg.includes('Layer 2'));
    assert.ok(svg.includes('Layer 3'));
  });
});
