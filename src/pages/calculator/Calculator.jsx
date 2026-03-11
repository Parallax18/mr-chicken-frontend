import { useState, useCallback } from 'react'
import { Calculator as CalcIcon, Bird, ShoppingCart, TrendingUp, Scale } from 'lucide-react'
import { Card, CardHeader } from '../../components/ui/Card'
import { formatNaira, formatPercent } from '../../utils/formatters'
import { PRODUCTS, EXTRAS } from '../../data/seedData'

const N   = (v) => Number(v) || 0
const pct = (part, total) => total > 0 ? ((part / total) * 100).toFixed(1) : '0.0'

function ResultRow({ label, value, highlight = false, sub }) {
  return (
    <div className={`flex justify-between items-start py-2.5 border-b border-border/50 last:border-0 gap-2 ${highlight ? 'bg-accent/5 -mx-4 px-4 rounded-lg' : ''}`}>
      <div className="min-w-0">
        <span className={`text-sm ${highlight ? 'font-semibold text-white' : 'text-muted'}`}>{label}</span>
        {sub && <p className="text-xs text-muted/70 mt-0.5">{sub}</p>}
      </div>
      <span className={`text-sm font-bold flex-shrink-0 ${highlight ? 'text-accent text-base' : 'text-white'}`}>{value}</span>
    </div>
  )
}

function FieldInput({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label className="text-xs text-muted block mb-1">{label}</label>
      <input
        type="number"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-accent"
      />
    </div>
  )
}

// ─── 1. Flock Economics ────────────────────────────────────────────────────────
function FlockEconomics() {
  const [v, setV] = useState({
    birds: 500, docPricePerBird: 600,
    starterBags: 20, starterPrice: 7500,
    growerBags: 25, growerPrice: 8500,
    finisherBags: 30, finisherPrice: 8500,
    vaccination: 50000, misc: 20000,
    mortalityPct: 3, avgWeightKg: 2.4,
    packPriceNaira: 3000,
  })
  const s = (k) => (e) => setV((p) => ({ ...p, [k]: e.target.value }))

  const docCost      = N(v.birds) * N(v.docPricePerBird)
  const starterCost  = N(v.starterBags) * N(v.starterPrice)
  const growerCost   = N(v.growerBags)  * N(v.growerPrice)
  const finisherCost = N(v.finisherBags)* N(v.finisherPrice)
  const feedCost     = starterCost + growerCost + finisherCost
  const totalInvest  = docCost + feedCost + N(v.vaccination) + N(v.misc)
  const deaths       = Math.round(N(v.birds) * N(v.mortalityPct) / 100)
  const surviving    = N(v.birds) - deaths
  const totalMeatKg  = surviving * N(v.avgWeightKg)
  const costPerKg    = totalMeatKg > 0 ? totalInvest / totalMeatKg : 0
  const costPerBird  = surviving > 0 ? totalInvest / surviving : 0
  const packsFromFlock = surviving > 0 ? Math.floor(surviving * 2) : 0
  const potRevenue   = packsFromFlock * N(v.packPriceNaira)
  const grossProfit  = potRevenue - totalInvest
  const margin       = potRevenue > 0 ? (grossProfit / potRevenue * 100) : 0
  const breakEvenPacks = N(v.packPriceNaira) > 0 ? Math.ceil(totalInvest / N(v.packPriceNaira)) : 0

  const fields = [
    ['birds','Initial Birds','500'],['docPricePerBird','DOC Price/Bird (₦)','600'],
    ['starterBags','Starter Bags','20'],['starterPrice','Starter ₦/Bag','7500'],
    ['growerBags','Grower Bags','25'],['growerPrice','Grower ₦/Bag','8500'],
    ['finisherBags','Finisher Bags','30'],['finisherPrice','Finisher ₦/Bag','8500'],
    ['vaccination','Vaccination (₦)','50000'],['misc','Misc/Labour (₦)','20000'],
    ['mortalityPct','Mortality (%)','3'],['avgWeightKg','Avg Weight (kg)','2.4'],
    ['packPriceNaira','Pack Price (₦)','3000'],
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
      <Card>
        <CardHeader title="Flock Economics" subtitle="Full batch profitability" icon={Bird} />
        <div className="grid grid-cols-2 gap-2 md:gap-3">
          {fields.map(([key, label, placeholder]) => (
            <FieldInput key={key} label={label} value={v[key]} onChange={s(key)} placeholder={placeholder} />
          ))}
        </div>
      </Card>
      <div className="space-y-4">
        <Card>
          <CardHeader title="Cost Breakdown" icon={Scale} />
          <ResultRow label="DOC Cost"         value={formatNaira(docCost)} />
          <ResultRow label="Starter Feed"     value={formatNaira(starterCost)} />
          <ResultRow label="Grower Feed"      value={formatNaira(growerCost)} />
          <ResultRow label="Finisher Feed"    value={formatNaira(finisherCost)} />
          <ResultRow label="Vaccination"      value={formatNaira(N(v.vaccination))} />
          <ResultRow label="Misc / Labour"    value={formatNaira(N(v.misc))} />
          <ResultRow label="TOTAL INVESTMENT" value={formatNaira(totalInvest)} highlight />
        </Card>
        <Card>
          <CardHeader title="Yield & Profitability" icon={TrendingUp} />
          <ResultRow label="Surviving Birds"   value={`${surviving.toLocaleString()}`} sub={`${deaths} deaths`} />
          <ResultRow label="Total Meat"        value={`${totalMeatKg.toFixed(0)} kg`} />
          <ResultRow label="Cost per KG"       value={formatNaira(Math.round(costPerKg))} />
          <ResultRow label="Cost per Bird"     value={formatNaira(Math.round(costPerBird))} />
          <ResultRow label="Packs from Flock"  value={`~${packsFromFlock.toLocaleString()}`} sub="2 packs per bird" />
          <ResultRow label="Potential Revenue" value={formatNaira(potRevenue)} />
          <ResultRow label="Break-Even Packs"  value={`${breakEvenPacks.toLocaleString()}`} />
          <ResultRow label="GROSS PROFIT"      value={`${formatNaira(Math.abs(Math.round(grossProfit)))} ${grossProfit >= 0 ? '✅' : '❌'}`} highlight />
          <ResultRow label="Profit Margin"     value={`${margin.toFixed(1)}%`} />
        </Card>
      </div>
    </div>
  )
}

// ─── 2. Revenue Estimator ──────────────────────────────────────────────────────
function RevenueEstimator() {
  const [v, setV] = useState({ packs: 20, extraSandwich: 0, extraWings: 0, extraZobo: 0, extraKunu: 0, extraSoy: 0 })
  const s = (k) => (e) => setV((p) => ({ ...p, [k]: e.target.value }))

  const packRevenue  = N(v.packs) * PRODUCTS.pack.basePrice
  const extraRevenue = N(v.extraSandwich)*800 + N(v.extraWings)*600 + N(v.extraZobo)*400 + N(v.extraKunu)*400 + N(v.extraSoy)*400
  const total        = packRevenue + extraRevenue

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
      <Card>
        <CardHeader title="Revenue Estimator" subtitle="Enter quantities sold" icon={ShoppingCart} />
        <div className="space-y-3">
          {[
            ['packs','Packs Sold','20'],['extraSandwich','Extra Sandwich','0'],
            ['extraWings','Extra Wings','0'],['extraZobo','Extra Zobo','0'],
            ['extraKunu','Extra Kunu','0'],['extraSoy','Extra Soy Milk','0'],
          ].map(([key, label, placeholder]) => (
            <div key={key} className="flex items-center justify-between gap-3">
              <label className="text-sm text-muted flex-1">{label}</label>
              <input type="number" min={0} value={v[key]} onChange={s(key)} placeholder={placeholder}
                className="w-20 bg-bg border border-border rounded-lg px-3 py-2 text-sm text-white text-right focus:outline-none focus:ring-1 focus:ring-accent" />
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <CardHeader title="Revenue Breakdown" icon={TrendingUp} />
        {N(v.packs) > 0           && <ResultRow label={`Packs ×${N(v.packs)}`}           value={formatNaira(packRevenue)} />}
        {N(v.extraSandwich) > 0   && <ResultRow label={`Extra Sandwich ×${N(v.extraSandwich)}`} value={formatNaira(N(v.extraSandwich)*800)} />}
        {N(v.extraWings) > 0      && <ResultRow label={`Extra Wings ×${N(v.extraWings)}`}      value={formatNaira(N(v.extraWings)*600)} />}
        {N(v.extraZobo) > 0       && <ResultRow label={`Extra Zobo ×${N(v.extraZobo)}`}       value={formatNaira(N(v.extraZobo)*400)} />}
        {N(v.extraKunu) > 0       && <ResultRow label={`Extra Kunu ×${N(v.extraKunu)}`}       value={formatNaira(N(v.extraKunu)*400)} />}
        {N(v.extraSoy) > 0        && <ResultRow label={`Extra Soy ×${N(v.extraSoy)}`}         value={formatNaira(N(v.extraSoy)*400)} />}
        <div className="mt-4 pt-2 border-t border-border">
          <ResultRow label="TOTAL REVENUE" value={formatNaira(total)} highlight />
          <ResultRow label="Pack %"   value={`${pct(packRevenue, total)}%`} />
          <ResultRow label="Extras %" value={`${pct(extraRevenue, total)}%`} />
        </div>
      </Card>
    </div>
  )
}

// ─── 3. Break-Even ─────────────────────────────────────────────────────────────
function BreakEven() {
  const [v, setV] = useState({ rent: 50000, wages: 70000, utilities: 15000, otherFixed: 10000, packCOGS: 1800, packPrice: 3000, dailyVolume: 30 })
  const s = (k) => (e) => setV((p) => ({ ...p, [k]: e.target.value }))

  const fixedCosts       = N(v.rent)+N(v.wages)+N(v.utilities)+N(v.otherFixed)
  const contributionPer  = N(v.packPrice)-N(v.packCOGS)
  const breakEvenUnits   = contributionPer > 0 ? Math.ceil(fixedCosts/contributionPer) : 0
  const breakEvenRevenue = breakEvenUnits * N(v.packPrice)
  const daysToBreakEven  = N(v.dailyVolume) > 0 ? Math.ceil(breakEvenUnits/N(v.dailyVolume)) : 0
  const marginPct        = N(v.packPrice) > 0 ? (contributionPer/N(v.packPrice)*100) : 0

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
      <Card>
        <CardHeader title="Break-Even Analysis" subtitle="Monthly fixed costs + pack economics" icon={TrendingUp} />
        <div className="space-y-3">
          {[
            ['rent','Monthly Rent (₦)','50000'],['wages','Monthly Wages (₦)','70000'],
            ['utilities','Utilities/Gas (₦)','15000'],['otherFixed','Other Fixed (₦)','10000'],
            ['packCOGS','Variable Cost/Pack (₦)','1800'],['packPrice','Pack Price (₦)','3000'],
            ['dailyVolume','Avg Daily Volume','30'],
          ].map(([key, label, placeholder]) => (
            <FieldInput key={key} label={label} value={v[key]} onChange={s(key)} placeholder={placeholder} />
          ))}
        </div>
      </Card>
      <Card>
        <CardHeader title="Results" icon={Scale} />
        <ResultRow label="Fixed Costs"          value={formatNaira(fixedCosts)} />
        <ResultRow label="Contribution/Pack"    value={formatNaira(contributionPer)} sub="Price − Variable Cost" />
        <ResultRow label="Contribution Margin"  value={`${marginPct.toFixed(1)}%`} />
        <ResultRow label="BREAK-EVEN VOLUME"    value={`${breakEvenUnits.toLocaleString()} packs`} highlight />
        <ResultRow label="Break-Even Revenue"   value={formatNaira(breakEvenRevenue)} />
        <ResultRow label="Days at Current Vol." value={`${daysToBreakEven} days`} sub={`${N(v.dailyVolume)} packs/day`} />
        {contributionPer <= 0 && (
          <div className="mt-3 p-3 bg-danger/10 border border-danger/20 rounded-lg">
            <p className="text-xs text-danger">⚠️ Price is at or below variable cost. Cannot break even.</p>
          </div>
        )}
      </Card>
    </div>
  )
}

// ─── 4. Cost Per KG ───────────────────────────────────────────────────────────
function CostPerKg() {
  const [v, setV] = useState({ birds: 500, docTotal: 300000, feedTotal: 595000, vaccination: 50000, misc: 20000, mortality: 15, avgWeight: 2.4, pricePerPack: 3000 })
  const s = (k) => (e) => setV((p) => ({ ...p, [k]: e.target.value }))

  const surviving     = N(v.birds)-N(v.mortality)
  const totalInvest   = N(v.docTotal)+N(v.feedTotal)+N(v.vaccination)+N(v.misc)
  const totalKg       = surviving*N(v.avgWeight)
  const costPerKg     = totalKg > 0 ? totalInvest/totalKg : 0
  const costPerBird   = surviving > 0 ? totalInvest/surviving : 0
  const costPerPack   = costPerBird/2
  const profitPerPack = N(v.pricePerPack)-costPerPack
  const profitPct     = N(v.pricePerPack) > 0 ? (profitPerPack/N(v.pricePerPack)*100) : 0

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
      <Card>
        <CardHeader title="Cost Per KG" subtitle="Total investment vs meat yield" icon={Scale} />
        <div className="space-y-3">
          {[
            ['birds','Total Birds','500'],['docTotal','DOC Cost Total (₦)','300000'],
            ['feedTotal','Feed Cost Total (₦)','595000'],['vaccination','Vaccination (₦)','50000'],
            ['misc','Misc/Labour (₦)','20000'],['mortality','Actual Deaths','15'],
            ['avgWeight','Avg Slaughter Wt (kg)','2.4'],['pricePerPack','Pack Sale Price (₦)','3000'],
          ].map(([key, label, placeholder]) => (
            <FieldInput key={key} label={label} value={v[key]} onChange={s(key)} placeholder={placeholder} />
          ))}
        </div>
      </Card>
      <Card>
        <CardHeader title="Results" icon={TrendingUp} />
        <ResultRow label="Surviving Birds"  value={`${surviving.toLocaleString()}`} />
        <ResultRow label="Total Meat Yield" value={`${totalKg.toFixed(1)} kg`} />
        <ResultRow label="Total Investment" value={formatNaira(totalInvest)} />
        <ResultRow label="COST PER KG"      value={formatNaira(Math.round(costPerKg))} highlight />
        <ResultRow label="Cost per Bird"    value={formatNaira(Math.round(costPerBird))} />
        <ResultRow label="Cost per Pack"    value={formatNaira(Math.round(costPerPack))} sub="~2 packs per bird" />
        <ResultRow label="PROFIT PER PACK"  value={`${formatNaira(Math.round(profitPerPack))} ${profitPerPack >= 0 ? '✅' : '❌'}`} highlight />
        <ResultRow label="Profit Margin"    value={`${profitPct.toFixed(1)}%`} />
      </Card>
    </div>
  )
}

// ─── 5. Quick Calculator ──────────────────────────────────────────────────────
function QuickCalc() {
  const [display, setDisplay] = useState('0')
  const [prev, setPrev]       = useState(null)
  const [op, setOp]           = useState(null)
  const [fresh, setFresh]     = useState(true)

  const pressDigit = useCallback((d) => {
    setDisplay((cur) => {
      if (fresh) { setFresh(false); return d }
      if (cur === '0' && d !== '.') return d
      if (d === '.' && cur.includes('.')) return cur
      return cur + d
    })
  }, [fresh])

  const pressOp = useCallback((o) => { setPrev(display); setOp(o); setFresh(true) }, [display])

  const pressEq = useCallback(() => {
    if (!op || prev == null) return
    const a = parseFloat(prev), b = parseFloat(display)
    let result
    if (op === '+') result = a + b
    else if (op === '−') result = a - b
    else if (op === '×') result = a * b
    else if (op === '÷') result = b !== 0 ? a / b : 'Error'
    else if (op === '%') result = a * (b / 100)
    const str = typeof result === 'number'
      ? (Number.isInteger(result) ? result.toString() : result.toFixed(6).replace(/\.?0+$/, ''))
      : 'Error'
    setDisplay(str); setPrev(null); setOp(null); setFresh(true)
  }, [op, prev, display])

  const clear      = () => { setDisplay('0'); setPrev(null); setOp(null); setFresh(true) }
  const toggleSign = () => setDisplay((d) => d.startsWith('-') ? d.slice(1) : '-' + d)

  const btnCls = (variant = 'default') => `
    flex items-center justify-center rounded-xl text-lg font-semibold h-14 transition-all active:scale-95
    ${variant === 'op'     ? 'bg-accent/20 text-accent hover:bg-accent/30 border border-accent/20' : ''}
    ${variant === 'accent' ? 'bg-accent text-white hover:bg-accentHover shadow-lg shadow-accent/30' : ''}
    ${variant === 'default'? 'bg-surfaceAlt text-white hover:bg-mid/30 border border-border' : ''}
    ${variant === 'muted'  ? 'bg-surface text-muted hover:bg-surfaceAlt border border-border' : ''}
  `
  const buttons = [
    { l:'C',  a:clear,              v:'muted' }, { l:'±', a:toggleSign,         v:'muted' },
    { l:'%',  a:()=>pressOp('%'),   v:'muted' }, { l:'÷', a:()=>pressOp('÷'),   v:'op' },
    { l:'7',  a:()=>pressDigit('7') },           { l:'8', a:()=>pressDigit('8') },
    { l:'9',  a:()=>pressDigit('9') },           { l:'×', a:()=>pressOp('×'),    v:'op' },
    { l:'4',  a:()=>pressDigit('4') },           { l:'5', a:()=>pressDigit('5') },
    { l:'6',  a:()=>pressDigit('6') },           { l:'−', a:()=>pressOp('−'),    v:'op' },
    { l:'1',  a:()=>pressDigit('1') },           { l:'2', a:()=>pressDigit('2') },
    { l:'3',  a:()=>pressDigit('3') },           { l:'+', a:()=>pressOp('+'),    v:'op' },
    { l:'0',  a:()=>pressDigit('0'), wide:true },{ l:'.', a:()=>pressDigit('.') },
    { l:'=',  a:pressEq,             v:'accent' },
  ]

  return (
    <div className="flex justify-center">
      <div className="w-full max-w-sm">
        <Card>
          <div className="bg-bg rounded-xl p-4 mb-4 min-h-[80px] flex flex-col items-end justify-end">
            {prev && op && <p className="text-muted text-sm mb-1">{prev} {op}</p>}
            <p className="text-white text-3xl font-bold font-mono truncate max-w-full">
              {isNaN(parseFloat(display)) ? display : parseFloat(display).toLocaleString('en-NG', { maximumFractionDigits: 8 })}
            </p>
            {!isNaN(parseFloat(display)) && parseFloat(display) > 0 && (
              <p className="text-muted text-xs mt-1">≈ {formatNaira(Math.round(parseFloat(display)))}</p>
            )}
          </div>
          <div className="grid grid-cols-4 gap-2">
            {buttons.map(({ l, a, v, wide }, i) => (
              <button key={i} onClick={a} className={`${btnCls(v || 'default')} ${wide ? 'col-span-2' : ''}`}>{l}</button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
const MODES = [
  { id: 'flock',    label: 'Flock Economics',  icon: Bird },
  { id: 'revenue',  label: 'Revenue',          icon: ShoppingCart },
  { id: 'breakeven',label: 'Break-Even',       icon: TrendingUp },
  { id: 'costkg',   label: 'Cost Per KG',      icon: Scale },
  { id: 'quick',    label: 'Quick Calc',       icon: CalcIcon },
]

export function Calculator() {
  const [mode, setMode] = useState('flock')
  return (
    <div className="space-y-4 md:space-y-5">
      {/* Mode tabs — horizontal scroll on mobile */}
      <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0 pb-1">
        <div className="flex gap-2 w-fit">
          {MODES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setMode(id)}
              className={`flex-shrink-0 flex items-center gap-2 px-3 md:px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                mode === id
                  ? 'bg-accent text-white shadow-sm shadow-accent/20'
                  : 'bg-surface border border-border text-muted hover:text-white hover:border-mid'
              }`}
            >
              <Icon size={14} />
              <span className="hidden sm:inline">{label}</span>
              <span className="sm:hidden">{label.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      </div>

      {mode === 'flock'     && <FlockEconomics />}
      {mode === 'revenue'   && <RevenueEstimator />}
      {mode === 'breakeven' && <BreakEven />}
      {mode === 'costkg'    && <CostPerKg />}
      {mode === 'quick'     && <QuickCalc />}
    </div>
  )
}
