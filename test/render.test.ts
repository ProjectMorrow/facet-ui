import { describe, expect, it } from 'vitest';
import { explain } from '../src/explain.js';
import { toHtml } from '../src/html.js';
import { render } from '../src/render.js';

const document = {
  view: 'orders.attention',
  purpose: 'Decide which orders need action today',
  content: {
    overdue_orders: 'data.orders.overdue',
    disputed_orders: 'data.orders.disputed',
    revenue_today: 'data.revenue.today',
  },
  highlight: ['disputed_orders'],
  actions: ['contact.customer', 'issue.refund', 'delete.order'],
};

function context(overrides: Record<string, unknown> = {}) {
  return {
    viewer: { role: 'support', locale: 'en-US' },
    environment: { theme: 'light', device: 'desktop' },
    permissions: { 'issue.refund': false, 'delete.order': false },
    ...overrides,
  };
}

describe('facet renderer', () => {
  it('always gives the same result for the same input', () => {
    expect(render(document, context())).toEqual(render(document, context()));
    expect(toHtml(render(document, context()))).toBe(toHtml(render(document, context())));
  });

  it('changes the layout for a phone', () => {
    const desktop = render(document, context());
    const phone = render(document, context({ environment: { theme: 'light', device: 'phone' } }));
    expect(desktop.layout).toBe('two-column');
    expect(phone.layout).toBe('single-column');
    expect(desktop.sections.map(section => section.key)).toEqual(['primary', 'secondary', 'actions']);
    expect(phone.sections.map(section => section.key)).toEqual(['primary', 'actions']);
  });

  it('moves the fields about the viewer role forward', () => {
    const support = render(document, context());
    const finance = render(document, context({ viewer: { role: 'revenue' } }));
    expect(support.sections[0].children.map(item => item.key)).toEqual(['disputed_orders']);
    expect(finance.sections[0].children.map(item => item.key)).toEqual([
      'disputed_orders',
      'revenue_today',
    ]);
  });

  it('never shows an action the viewer is denied', () => {
    const decision = render(document, context());
    const actions = decision.sections
      .flatMap(section => section.children)
      .filter(item => item.kind === 'action')
      .map(item => item.key);
    expect(actions).toEqual(['contact.customer']);
    expect(toHtml(decision)).not.toContain('issue.refund');
  });

  it('follows a right-to-left language', () => {
    const arabic = render(document, context({ viewer: { role: 'support', locale: 'ar-EG' } }));
    const english = render(document, context());
    expect(arabic.direction).toBe('rtl');
    expect(english.direction).toBe('ltr');
    expect(toHtml(arabic)).toContain('dir="rtl"');
  });

  it('treats every piece of text as text, never as markup', () => {
    const html = toHtml(
      render(
        { ...document, view: '<script>alert(1)</script>' },
        context({ viewer: { role: '<script>x</script>', locale: 'en-US' } })
      )
    );
    expect(html).not.toContain('<script>alert');
    expect(html).toContain('&lt;script&gt;');
  });

  it('rejects a document with a field it does not know', () => {
    expect(() => render({ ...document, colour: 'red' }, context())).toThrow();
  });

  it('shows the words given for a field or action, and the name otherwise', () => {
    const labelled = render(
      {
        ...document,
        content: { disputed_orders: { ref: 'data.d', label: 'Disputed <orders>' } },
        actions: [{ key: 'contact.customer', label: 'Contact customer' }],
      },
      context()
    );
    const html = toHtml(labelled);
    expect(html).toContain('Disputed &lt;orders&gt;');
    expect(html).toContain('>Contact customer</button>');
    const plain = toHtml(render(document, context()));
    expect(plain).toContain('>disputed_orders</span>');
    expect(plain).toContain('>contact.customer</button>');
  });

  it('can explain each choice', () => {
    const lines = explain(render(document, context()));
    expect(lines).toContain('two-column: device of the viewer');
    expect(lines.some(line => line.includes('disputed_orders: first: highlighted'))).toBe(true);
  });
});
