/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Plus, 
  Minus, 
  Info, 
  TrendingUp, 
  PieChart as PieChartIcon, 
  Table as TableIcon, 
  RefreshCcw,
  Calculator,
  ArrowRight,
  Target,
  Clock,
  Percent
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

interface CalculationResult {
  month: number;
  year: number;
  interest: number;
  totalInterest: number;
  totalInvested: number;
  totalAccumulated: number;
}

interface Summary {
  totalFinal: number;
  totalInvested: number;
  totalInterest: number;
}

// --- Helpers ---

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-PT', {
    style: 'currency',
    currency: 'EUR',
  }).format(value);
};

const formatPercent = (value: number) => {
  return value.toLocaleString('pt-PT', { maximumFractionDigits: 2 }) + '%';
};

export default function App() {
  // --- State ---
  const [initialValue, setInitialValue] = useState<number>(1000);
  const [monthlyContribution, setMonthlyContribution] = useState<number>(100);
  const [interestRate, setInterestRate] = useState<number>(8);
  const [rateType, setRateType] = useState<'annual' | 'monthly'>('annual');
  const [period, setPeriod] = useState<number>(10);
  const [periodType, setPeriodType] = useState<'years' | 'months'>('years');
  const [results, setResults] = useState<CalculationResult[]>([]);
  const [summary, setSummary] = useState<Summary>({ totalFinal: 0, totalInvested: 0, totalInterest: 0 });

  // --- Logic ---

  const calculate = () => {
    const totalMonths = periodType === 'years' ? period * 12 : period;
    
    // Monthly interest rate
    let i: number;
    if (rateType === 'annual') {
      // Nominal rate approach (divided by 12) is more common in simple calculators
      // i = (Math.pow(1 + interestRate / 100, 1 / 12) - 1); // Effective rate
      i = (interestRate / 100) / 12;
    } else {
      i = interestRate / 100;
    }

    const evolution: CalculationResult[] = [];
    let currentBalance = initialValue;
    let totalInvested = initialValue;
    let accumulatedInterest = 0;

    // Start at Month 0
    evolution.push({
      month: 0,
      year: 0,
      interest: 0,
      totalInterest: 0,
      totalInvested: initialValue,
      totalAccumulated: initialValue
    });

    for (let m = 1; m <= totalMonths; m++) {
      const interestForMonth = currentBalance * i;
      currentBalance += interestForMonth + monthlyContribution;
      totalInvested += monthlyContribution;
      accumulatedInterest += interestForMonth;

      evolution.push({
        month: m,
        year: Math.floor(m / 12),
        interest: interestForMonth,
        totalInterest: accumulatedInterest,
        totalInvested: totalInvested,
        totalAccumulated: currentBalance
      });
    }

    setResults(evolution);
    setSummary({
      totalFinal: currentBalance,
      totalInvested: totalInvested,
      totalInterest: accumulatedInterest
    });
  };

  // Initial calculation
  useEffect(() => {
    calculate();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 py-8 px-4 mb-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-gray-900 tracking-tight flex items-center gap-3">
              <Calculator className="text-brand-primary w-8 h-8" />
              Simulador de <span className="text-brand-primary">Juros Compostos</span>
            </h1>
            <p className="text-gray-500 mt-2 max-w-xl font-medium">
              Descubra o poder do tempo sobre o seu dinheiro e planeie o seu futuro financeiro com precisão.
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Controls Card */}
          <section className="lg:col-span-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-6 sticky top-8">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2 border-b border-gray-50 pb-4">
              <TrendingUp className="text-brand-primary w-5 h-5" />
              Parâmetros da Simulação
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center justify-between">
                  <span>Valor Inicial (€)</span>
                  <Info className="w-4 h-4 text-gray-300" />
                </label>
                <div className="relative group">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium group-focus-within:text-brand-primary transition-colors">€</span>
                  <input 
                    type="number"
                    value={initialValue}
                    onChange={(e) => setInitialValue(Number(e.target.value))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-8 pr-4 outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all font-semibold"
                    id="initial-value"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center justify-between">
                  <span>Valor Mensal (€)</span>
                  <Plus className="w-4 h-4 text-gray-300" />
                </label>
                <div className="relative group">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium group-focus-within:text-brand-primary transition-colors">€</span>
                  <input 
                    type="number"
                    value={monthlyContribution}
                    onChange={(e) => setMonthlyContribution(Number(e.target.value))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-8 pr-4 outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all font-semibold"
                    id="monthly-contribution"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center justify-between">
                  <span>Taxa de Juros (%)</span>
                  <Percent className="w-4 h-4 text-gray-300" />
                </label>
                <div className="flex gap-2">
                  <input 
                    type="number"
                    step="0.01"
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                    className="flex-1 bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all font-semibold"
                    id="interest-rate"
                  />
                  <select 
                    value={rateType}
                    onChange={(e) => setRateType(e.target.value as any)}
                    className="w-32 bg-gray-50 border border-gray-200 rounded-xl py-3 px-3 outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm font-bold text-gray-600 appearance-none cursor-pointer text-center"
                  >
                    <option value="annual">Anual</option>
                    <option value="monthly">Mensal</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center justify-between">
                  <span>Período</span>
                  <Clock className="w-4 h-4 text-gray-300" />
                </label>
                <div className="flex gap-2">
                  <input 
                    type="number"
                    value={period}
                    onChange={(e) => setPeriod(Number(e.target.value))}
                    className="flex-1 bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all font-semibold"
                    id="period"
                  />
                  <select 
                    value={periodType}
                    onChange={(e) => setPeriodType(e.target.value as any)}
                    className="w-32 bg-gray-50 border border-gray-200 rounded-xl py-3 px-3 outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm font-bold text-gray-600 appearance-none cursor-pointer text-center"
                  >
                    <option value="years">Anos</option>
                    <option value="months">Meses</option>
                  </select>
                </div>
              </div>
            </div>

            <button 
              onClick={calculate}
              className="w-full bg-brand-primary hover:bg-brand-secondary text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-brand-primary/20 flex items-center justify-center gap-2 mt-4 cursor-pointer"
              id="calculate-button"
            >
              Calcular
            </button>

            <button 
              onClick={() => {
                setInitialValue(0);
                setMonthlyContribution(0);
                setInterestRate(8);
                setPeriod(1);
              }}
              className="text-gray-400 hover:text-gray-600 text-sm font-bold flex items-center justify-center gap-1.5 py-2 transition-colors"
            >
              <RefreshCcw className="w-3.5 h-3.5" />
              Limpar Campos
            </button>
          </section>

          {/* Results Area */}
          <section className="lg:col-span-8 flex flex-col gap-8">
            
            {/* Cards Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-brand-primary p-6 rounded-2xl text-white shadow-lg shadow-brand-primary/10"
              >
                <p className="text-white/70 text-sm font-semibold uppercase tracking-wider mb-1">Total Acumulado</p>
                <h3 className="text-2xl font-bold font-display">{formatCurrency(summary.totalFinal)}</h3>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
              >
                <p className="text-gray-400 text-sm font-semibold uppercase tracking-wider mb-1">Total Investido</p>
                <h3 className="text-2xl font-bold font-display text-gray-900">{formatCurrency(summary.totalInvested)}</h3>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
              >
                <p className="text-gray-400 text-sm font-semibold uppercase tracking-wider mb-1">Total em Juros</p>
                <h3 className="text-2xl font-bold font-display text-green-600">{formatCurrency(summary.totalInterest)}</h3>
              </motion.div>
            </div>

            {/* Graph Card */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100"
            >
              <h3 className="text-xl font-bold text-gray-800 mb-8 flex items-center gap-2">
                <PieChartIcon className="text-brand-primary w-5 h-5" />
                Gráfico de Evolução
              </h3>
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={results.filter((_, i) => i % (Math.max(1, Math.floor(results.length / 20))) === 0)}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#111827" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#111827" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b0000" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#8b0000" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f1" />
                    <XAxis 
                      dataKey="month" 
                      label={{ value: periodType === 'years' ? 'Meses' : 'Meses', position: 'insideBottomRight', offset: -10, fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: '#9ca3af' }}
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: '#9ca3af' }}
                      tickFormatter={(val) => `€${val >= 1000 ? (val/1000).toFixed(1) + 'k' : val}`}
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                      formatter={(value: number) => [formatCurrency(value), '']}
                      labelFormatter={(label) => `Mês ${label}`}
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                    <Area 
                      type="monotone" 
                      dataKey="totalInvested" 
                      name="Valor Investido"
                      stroke="#111827" 
                      fillOpacity={1} 
                      fill="url(#colorInvested)" 
                      strokeWidth={2}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="totalAccumulated" 
                      name="Total Acumulado"
                      stroke="#8b0000" 
                      fillOpacity={1} 
                      fill="url(#colorTotal)" 
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Table Card */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
            >
              <div className="p-6 md:p-8 border-b border-gray-50 flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <TableIcon className="text-brand-primary w-5 h-5" />
                  Evolução Detalhada
                </h3>
              </div>
              <div className="overflow-x-auto max-h-[500px]">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-gray-50 z-10">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest border-b border-gray-100">Ano / Mês</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest border-b border-gray-100">Juros do Mês</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest border-b border-gray-100">Total Investido</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest border-b border-gray-100 text-right">Acumulado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {results.map((row, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 text-sm">
                          <span className="font-bold text-gray-700">{Math.floor(row.month / 12)}a</span>
                          <span className="text-gray-400 mx-1">/</span>
                          <span className="text-gray-500">{row.month % 12}m</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-green-600 font-medium">+{formatCurrency(row.interest)}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{formatCurrency(row.totalInvested)}</td>
                        <td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">{formatCurrency(row.totalAccumulated)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </section>
        </div>

        {/* Educational Content Section */}
        <section className="mt-20 max-w-4xl mx-auto space-y-16">
          
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block bg-brand-primary/10 text-brand-primary text-xs font-bold px-3 py-1 rounded-full mb-4">CONCEITO</span>
              <h2 className="text-3xl font-display font-bold text-gray-900 mb-6 leading-tight">O que são Juros Compostos?</h2>
              <p className="text-lg text-gray-600 leading-relaxed mb-6">
                Diferente dos juros simples, que incidem apenas sobre o valor inicial, os juros compostos são calculados sobre o montante atualizado de cada período. 
              </p>
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-l-4 border-l-brand-primary">
                <p className="text-gray-900 font-bold italic text-lg leading-relaxed">
                  "Os juros compostos são a oitava maravilha do mundo. Quem os entende, ganha; quem não, paga."
                </p>
                <cite className="block mt-4 text-gray-400 font-bold">— Atribuído a Albert Einstein</cite>
              </div>
            </div>
            <div className="bg-gray-100 rounded-2xl p-8 flex flex-col gap-4">
              <div className="flex items-start gap-4 p-4 bg-white rounded-xl shadow-sm">
                <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">Efeito Bola de Neve</h4>
                  <p className="text-sm text-gray-500">O seu rendimento gera mais rendimento, criando um crescimento exponencial.</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 bg-white rounded-xl shadow-sm">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">Tempo é Tudo</h4>
                  <p className="text-sm text-gray-500">Quanto mais cedo começar, menor precisa ser o esforço mensal para atingir a sua meta.</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 bg-white rounded-xl shadow-sm">
                <Target className="w-10 h-10 text-green-600" />
                <div>
                  <h4 className="font-bold text-gray-900">Consistência</h4>
                  <p className="text-sm text-gray-500">Pequenos aportes mensais fazem uma diferença monumental em décadas.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-display font-bold text-gray-900 mb-8 border-b border-gray-50 pb-6 uppercase tracking-wider">
              Guia Rápido de Utilização
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { step: "01", title: "O Ponto de Partida", desc: "Defina o valor inicial no campo 'Valor Inicial'. Pode começar com zero, se preferir." },
                { step: "02", title: "Reforço Mensal", desc: "Introduza quanto pretende poupar todos os meses em 'Valor Mensal'." },
                { step: "03", title: "Expectativa de Taxa", desc: "Insira a taxa de juros estimada (ex: 8% ao ano). Pode alternar entre mensal e anual." },
                { step: "04", title: "Defina o Prazo", desc: "Escolha por quanto tempo o dinheiro ficará aplicado. O tempo é o seu maior aliado." }
              ].map((item, idx) => (
                <div key={idx} className="relative group">
                  <span className="text-6xl font-display font-black text-gray-50 absolute -top-10 -left-4 z-0 group-hover:text-brand-primary/5 transition-colors">{item.step}</span>
                  <div className="relative z-10">
                    <h4 className="font-bold text-gray-900 mb-2">{item.title}</h4>
                    <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-brand-primary text-white p-8 rounded-3xl">
              <h3 className="text-xl font-bold mb-4">Fórmula Matemática</h3>
              <div className="bg-white/10 p-4 rounded-xl font-mono text-lg mb-4 text-center">
                M = C * (1 + i)<sup>t</sup>
              </div>
              <p className="text-sm text-white/80 leading-relaxed">
                Nesta aplicação, expandimos a fórmula para incluir aportes mensais (PMT), fazendo o cálculo mês a mês para garantir que cada euro investido comece a render juros imediatamente.
              </p>
            </div>
            <div className="bg-gray-900 text-white p-8 rounded-3xl">
              <h3 className="text-xl font-bold mb-4">Diferença para Juros Simples</h3>
              <p className="text-sm text-gray-400 mb-4 font-medium">
                Enquanto nos juros simples o crescimento é <span className="text-white">linear</span> (uma linha reta), nos juros compostos ele é <span className="text-white">exponencial</span> (uma curva que acelera).
              </p>
              <div className="flex items-center gap-2 text-xs font-bold">
                <div className="w-3 h-3 rounded-full bg-gray-700"></div>
                <span className="text-gray-500">Simples (mais lento)</span>
                <div className="w-3 h-3 rounded-full bg-brand-primary ml-4"></div>
                <span>Compostos (mais rápido)</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="max-w-6xl mx-auto px-4 mt-20 text-center text-gray-400 text-sm font-medium">
        <p>© {new Date().getFullYear()} Simulador Financeiro. Use responsavelmente para o seu planeamento.</p>
      </footer>
    </div>
  );
}
