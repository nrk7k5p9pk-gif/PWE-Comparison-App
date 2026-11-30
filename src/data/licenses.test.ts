import { describe, expect, it } from 'vitest';
import pkg from '../../package.json';
import licenses from './licenses.json';

describe('Lizenzliste (licenses.json)', () => {
  it('enthält jede Abhängigkeit der App – sonst „npm run licenses“ ausführen', () => {
    const listed = new Set(licenses.map((l) => l.name));
    for (const name of Object.keys(pkg.dependencies)) expect(listed).toContain(name);
  });

  it('jede Zeile hat Name, Version und Lizenz', () => {
    for (const l of licenses) {
      expect(l.name).not.toBe('');
      expect(l.version).not.toBe('');
      expect(l.license).not.toBe('');
    }
  });
});
