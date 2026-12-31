import { parseJson, query } from './db.js';

export async function getSettings() {
  const [row] = await query('SELECT data FROM settings WHERE id = 1');
  if (!row) throw new Error('No settings found. Run "npm run setup" first.');
  return parseJson(row.data);
}

export async function getContent({ includeHidden = false } = {}) {
  const where = includeHidden ? '' : 'WHERE visible = TRUE';
  // The Services page, footer and form need the services even if the home page hides that section.
  const sectionWhere = includeHidden ? '' : "WHERE visible = TRUE OR section_key = 'services'";
  const [settings, sections, items, media] = await Promise.all([
    getSettings(),
    query(`SELECT * FROM sections ${sectionWhere} ORDER BY sort_order`),
    query(`SELECT * FROM items ${where} ORDER BY sort_order, id`),
    query("SELECT url, alt FROM media WHERE alt <> ''"),
  ]);
  return {
    settings,
    alts: Object.fromEntries(media.map((m) => [m.url, m.alt])),
    sections: sections.map((s) => ({
      key: s.section_key, page: s.page, label: s.label, visible: Boolean(s.visible), content: parseJson(s.content),
      items: items.filter((i) => i.section_key === s.section_key)
        .map((i) => ({ id: i.id, title: i.title, subtitle: i.subtitle, body: i.body, image: i.image, category: i.category, icon: i.icon, details: i.details, visible: Boolean(i.visible) })),
    })),
  };
}
