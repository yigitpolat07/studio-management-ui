// İnsan figürünü önden ve arkadan çizer. Bölgenin rengi level değerinden (0-3) gelir.
// Yalnızca sol yarının çizimi yazılıdır; sağ yarı aynı çizimin aynadaki halidir.
const outline =
  'M100 54 L91 54 L90 67 C80 73 66 74 58 83 C50 93 50 108 47 124 C44 142 38 160 33 182 L27 206 C24 214 26 225 32 225 C38 225 40 214 43 206 L53 172 C58 158 61 146 65 132 C67 146 69 158 70 168 C68 182 63 196 62 214 C60 240 66 262 71 284 C69 304 71 322 75 346 L79 390 C74 398 69 407 75 410 L90 410 C93 402 92 394 92 386 C94 360 97 336 95 308 C96 290 98 262 100 232';

const shoulders = 'M88 71 C76 75 63 77 58 88 C54 97 54 107 53 116 C60 112 66 104 70 95 C74 86 82 80 88 76 Z';
const arms =
  'M52 119 C58 117 63 113 65 110 C66 126 62 142 57 154 C51 154 48 150 46 146 C47 136 50 128 52 119 Z M45 150 C48 156 52 158 55 158 C52 174 46 190 42 202 L34 200 C36 184 40 166 45 150 Z';

const front = {
  shoulders,
  arms,
  chest: 'M98 80 C88 78 78 82 73 92 C69 102 69 111 74 117 C84 123 94 120 98 114 Z',
  core: 'M98 119 C90 124 80 124 73 121 C71 136 72 150 74 164 C78 180 88 194 98 204 Z',
  quads: 'M70 184 C64 198 63 216 65 236 C67 254 71 268 75 276 C82 281 90 279 92 272 C95 254 97 236 97 218 C88 210 76 200 70 184 Z',
};

const back = {
  shoulders,
  arms,
  upper_back: 'M98 70 C90 74 84 78 76 85 C71 93 69 104 71 116 C75 130 85 140 98 144 Z',
  lower_back: 'M98 148 C88 146 80 140 73 131 C71 146 72 156 73 165 C82 163 92 165 98 171 Z',
  glutes: 'M98 175 C90 168 78 167 72 170 C65 184 63 198 65 210 C74 220 90 220 98 212 Z',
  hamstrings: 'M66 216 C74 224 88 224 97 217 C97 238 95 258 91 276 C84 282 76 281 73 276 C68 258 65 238 66 216 Z',
  calves: 'M73 286 C79 291 87 291 92 285 C95 304 95 324 90 342 C86 348 79 348 77 342 C72 324 70 304 73 286 Z',
};

const levelNames = ['hiç', 'az', 'orta', 'çok'];

function Side({ title, shapes, regions, marks, onSelect }) {
  return (
    <figure className="body-side">
      <svg viewBox="15 5 170 410" role="group" aria-label={`Vücut, ${title.toLocaleLowerCase('tr-TR')}`}>
        <ellipse className="body-skin" cx="100" cy="33" rx="17" ry="22" />
        <path className="body-skin" d={outline} />
        <path className="body-skin" d={outline} transform="translate(200 0) scale(-1 1)" />
        {regions.filter((region) => shapes[region.code]).map((region) => (
          <g
            key={region.id}
            className={`muscle level-${region.level} ${marks[region.id] || ''} ${onSelect ? 'clickable' : ''}`}
            role={onSelect ? 'button' : 'img'}
            tabIndex={onSelect ? 0 : undefined}
            aria-label={`${region.name}: ${levelNames[region.level]}`}
            onClick={() => onSelect?.(region)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' && event.key !== ' ') return;
              event.preventDefault();
              onSelect?.(region);
            }}
          >
            <title>{`${region.name}: ${levelNames[region.level]}`}</title>
            <path d={shapes[region.code]} />
            <path d={shapes[region.code]} transform="translate(200 0) scale(-1 1)" />
          </g>
        ))}
      </svg>
      <figcaption>{title}</figcaption>
    </figure>
  );
}

// regions: [{ id, code, name, level }]   marks: { bölgeNo: 'focus' | 'care' }
export default function BodyFigure({ regions, marks = {}, onSelect, legend = true }) {
  return (
    <div className="body-figure">
      <div className="body-sides">
        <Side title="Önden" shapes={front} regions={regions} marks={marks} onSelect={onSelect} />
        <Side title="Arkadan" shapes={back} regions={regions} marks={marks} onSelect={onSelect} />
      </div>
      {legend && (
        <p className="body-legend" aria-hidden="true">
          {levelNames.map((name, level) => <span key={name}><i className={`swatch level-${level}`} />{name}</span>)}
        </p>
      )}
    </div>
  );
}
