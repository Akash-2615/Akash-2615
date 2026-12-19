/**
 * build_skills.mjs — Generates portfolio-matched SVG cards for the GitHub README Tech Arsenal.
 *
 * HOW TO ADD A NEW TECHNOLOGY (1 line):
 *   Find the target category in `SKILLS.categories` (or `alsoFamiliarWith` / `softSkills`) below
 *   and add an entry:
 *     { name: 'Full Name', label: 'Short Label', icon: 'si:SiSlug' | 'lucide:IconName' | 'lobe:Name' | 'vendor:file.svg' | 'iconify:logos:slug', color: '#HEX' }
 *   Then run:
 *     node scripts/build_skills.mjs
 *   This regenerates /assets/skills/*.svg, /assets/stack-marquee.svg, and scripts/icon-report.json.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as SiIcons from 'react-icons/si';
import * as LucideIcons from 'lucide-react';
import * as LobeIcons from '@lobehub/icons';
import { getIconData, iconToSVG, iconToHTML, replaceIDs } from '@iconify/utils';
import logosJson from '@iconify-json/logos/icons.json' with { type: 'json' };

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'skills');
const VENDOR_DIR = path.join(__dirname, 'vendor-icons');
const MARQUEE_OUT = path.join(ROOT, 'assets', 'stack-marquee.svg');
const REPORT_OUT = path.join(__dirname, 'icon-report.json');

fs.mkdirSync(OUT_DIR, { recursive: true });

const THEME = {
  cardFill: '#0f1428',
  cardTop: '#141b35',
  cardBorder: '#8b7cf6',
  pillFill: '#171a38',
  lavender: '#a5a0f8',
  lucide: '#a78bfa',
  white: '#f1f5f9',
  label: '#e8eefc',
  muted: '#94a3b8',
  serif: "Georgia,'Times New Roman',serif",
  sans: "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif",
};

// Portfolio category header icons (from src/components/hero/icons.tsx)
const HEADER_ICONS = {
  cpu: 'M9 9h6v6H9V9ZM9 4v2.5M12 4v2.5M15 4v2.5M9 17.5V20M12 17.5V20M15 17.5V20M4 9h2.5M4 12h2.5M4 15h2.5M17.5 9H20M17.5 12H20M17.5 15H20',
  nodes: 'M8 8.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm8-2.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM16 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM9.7 7.4l4.5-1.6M9.8 8.4l4.7 6.4',
  chat: 'M6 17.5 3.5 20V6.5A2.5 2.5 0 0 1 6 4h12a2.5 2.5 0 0 1 2.5 2.5v8A2.5 2.5 0 0 1 18 17H6.5Z',
  neural: 'M6 7.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Zm12 0a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6ZM12 13.6a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6ZM6 20.1a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Zm12 0a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6ZM7.5 7.1 10.4 10.4M16.5 7.1 13.6 10.4M10.3 12.8 7.6 16.6M13.7 12.8l2.7 3.8',
  scan: 'M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M3 12h18M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6Z',
  spark: 'M12 3.2 13.2 8.6 18.8 10 13.2 11.4 12 16.8 10.8 11.4 5.2 10 10.8 8.6 12 3.2Z',
  database: 'M12 4c-4.2 0-7 1.2-7 2.8S7.8 9.6 12 9.6s7-1.2 7-2.8S16.2 4 12 4ZM5 9.4V14c0 1.6 2.8 2.8 7 2.8s7-1.2 7-2.8V9.4M5 14.6V19c0 1.6 2.8 2.8 7 2.8s7-1.2 7-2.8v-4.4',
  network: 'M8 7.2a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm8 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM6.2 20.2a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm11.6 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM9.5 6.6 7.2 16.2M14.5 6.6l2.3 9.6M10 5.4h4M8 18.2h8',
  layers: 'M12 3 3 8l9 5 9-5-9-5Zm-9 8 9 5 9-5M3 16l9 5 9-5',
  chart: 'M4 19.2h16M7.2 16.2V10M12 16.2V6.2M16.8 16.2v-4.2',
  server: 'M5 4.5h14a1 1 0 0 1 1 1V9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5.5a1 1 0 0 1 1-1ZM5 14h14a1 1 0 0 1 1 1v3.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V15a1 1 0 0 1 1-1ZM7.5 7h.01M7.5 16.5h.01',
  flask: 'M9.5 3h5M10.2 3v5.1L5.6 18a2 2 0 0 0 1.7 3h9.4a2 2 0 0 0 1.7-3l-4.6-9.9V3M8.2 14.5h7.6',
  core: 'M12 4.4a7.6 7.6 0 1 0 0 15.2 7.6 7.6 0 0 0 0-15.2ZM12 9.3a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4Z',
};

// Single declarative SKILLS config (exact order, labels, and grouping from DATA)
export const SKILLS = {
  categories: {
    languages: {
      title: 'Languages',
      headerIcon: 'cpu',
      cols: 6,
      items: [
        { name: 'Python', icon: 'si:SiPython', color: '#3776AB' },
        { name: 'SQL', icon: 'lucide:Database', color: THEME.lucide },
        { name: 'C', icon: 'si:SiC', color: '#A8B9CC' },
        { name: 'JavaScript', icon: 'si:SiJavascript', color: '#F7DF1E' },
        { name: 'TypeScript', icon: 'si:SiTypescript', color: '#3178C6' },
        { name: 'Bash', icon: 'vendor:bash.svg', lightenDark: true },
      ],
    },
    'cs-fundamentals': {
      title: 'CS Fundamentals',
      headerIcon: 'nodes',
      cols: 6,
      items: [
        { name: 'DSA', icon: 'lucide:Binary', color: THEME.lucide },
        { name: 'OOP', icon: 'lucide:Boxes', color: THEME.lucide },
        { name: 'Sys Design', icon: 'lucide:Workflow', color: THEME.lucide },
        { name: 'DBMS', icon: 'lucide:Database', color: THEME.lucide },
        { name: 'OS', icon: 'lucide:Cpu', color: THEME.lucide },
        { name: 'Networks', icon: 'lucide:Network', color: THEME.lucide },
      ],
    },
    'nlp-speech': {
      title: 'NLP & Speech',
      headerIcon: 'chat',
      cols: 6,
      items: [
        { name: 'spaCy', icon: 'si:SiSpacy', color: '#09A3D6' },
        { name: 'NLTK', icon: 'lucide:Languages', color: THEME.lucide },
        { name: 'SBERT', icon: 'lucide:TextSearch', color: THEME.lucide },
        { name: 'Whisper', icon: 'lucide:AudioLines', color: THEME.lucide },
        { name: 'STT', icon: 'lucide:Mic', color: THEME.lucide },
        { name: 'TTS', icon: 'lucide:Volume2', color: THEME.lucide },
      ],
    },
    'computer-vision': {
      title: 'Computer Vision',
      headerIcon: 'scan',
      cols: 4,
      items: [
        { name: 'OpenCV', icon: 'si:SiOpencv', color: '#8B7CFF' },
        { name: 'YOLO', icon: 'si:SiYolo', color: '#4C6FFF' },
        { name: 'InsightFace', icon: 'lucide:ScanFace', color: THEME.lucide },
        { name: 'MediaPipe', icon: 'si:SiMediapipe', color: '#0097A7' },
      ],
    },
    'ml-dl': {
      title: 'Machine Learning & Deep Learning',
      headerIcon: 'neural',
      cols: 5,
      items: [
        { name: 'PyTorch', icon: 'si:SiPytorch', color: '#EE4C2C' },
        { name: 'TensorFlow', icon: 'si:SiTensorflow', color: '#FF6F00' },
        { name: 'Keras', icon: 'si:SiKeras', color: '#D00000' },
        { name: 'Transformers', icon: 'lobe:HuggingFace' },
        { name: 'scikit-learn', icon: 'si:SiScikitlearn', color: '#F7931E' },
        { name: 'XGBoost', icon: 'vendor:xgboost.svg' },
        { name: 'SHAP', icon: 'lucide:ChartPie', color: THEME.lucide },
        { name: 'Optuna', icon: 'vendor:optuna.svg' },
        { name: 'CUDA', icon: 'si:SiNvidia', color: '#76B900' },
        { name: 'LoRA/PEFT', icon: 'lucide:SlidersHorizontal', color: THEME.lucide },
      ],
    },
    genai: {
      title: 'Generative AI & LLMs',
      headerIcon: 'spark',
      cols: 5,
      items: [
        { name: 'Claude', icon: 'si:SiAnthropic', color: '#E6D8C8' },
        { name: 'OpenAI', icon: 'lobe:OpenAI', color: '#F8FAFC' },
        { name: 'Gemini', icon: 'si:SiGooglegemini', color: '#8E75B2' },
        { name: 'Cohere', icon: 'lobe:Cohere', color: '#D97757' },
        { name: 'Groq', icon: 'vendor:groq.svg', color: '#F55036', lightenDark: true },
        { name: 'Ollama', icon: 'si:SiOllama', color: '#F4F4F5' },
        { name: 'vLLM', icon: 'si:SiVllm', color: '#7C6CFF' },
        { name: 'HF', icon: 'si:SiHuggingface', color: '#FFD21E' },
        { name: 'Prompting', icon: 'lucide:Sparkles', color: THEME.lucide },
      ],
    },
    agentic: {
      title: 'Agentic AI & Multi-Agent',
      headerIcon: 'network',
      cols: 6,
      items: [
        { name: 'LangChain', icon: 'si:SiLangchain', color: '#7FC8FF' },
        { name: 'LangGraph', icon: 'si:SiLanggraph', color: '#3DDC97' },
        { name: 'LlamaIndex', icon: 'lobe:LlamaIndex' },
        { name: 'CrewAI', icon: 'si:SiCrewai', color: '#F4F4F5' },
        { name: 'MCP', icon: 'si:SiModelcontextprotocol', color: '#F4F4F5' },
        { name: 'Pydantic', icon: 'si:SiPydantic', color: '#E92063' },
        { name: 'n8n', icon: 'si:SiN8N', color: '#EA4B71' },
        { name: 'Flowise', icon: 'vendor:flowise.png' },
        { name: 'LangSmith', icon: 'lobe:LangSmith', color: '#5EEAD4' },
        { name: 'Tool Calling', icon: 'lucide:Wrench', color: THEME.lucide },
        { name: 'Strands Agents', icon: 'lucide:Waypoints', color: THEME.lucide },
      ],
    },
    rag: {
      title: 'RAG & Vector Search',
      headerIcon: 'layers',
      cols: 3,
      items: [
        { name: 'Qdrant', icon: 'si:SiQdrant', color: '#DC244C' },
        { name: 'ChromaDB', icon: 'vendor:chroma.svg' },
        { name: 'Pinecone', icon: 'vendor:pinecone.svg', lightenDark: true },
        { name: 'FAISS', icon: 'si:SiMeta', color: '#0081FB' },
        { name: 'pgvector', icon: 'si:SiPostgresql', color: '#4169E1' },
        { name: 'Hybrid Search', icon: 'lucide:Blend', color: THEME.lucide },
      ],
    },
    'data-science': {
      title: 'Data Science & Analytics',
      headerIcon: 'chart',
      cols: 5,
      items: [
        { name: 'Pandas', icon: 'si:SiPandas', color: '#C4B5FD' },
        { name: 'NumPy', icon: 'si:SiNumpy', color: '#6CB6E3' },
        { name: 'SciPy', icon: 'si:SiScipy', color: '#8CAAE6' },
        { name: 'Matplotlib', icon: 'vendor:matplotlib.svg' },
        { name: 'Seaborn', icon: 'iconify:logos:seaborn' },
        { name: 'Plotly', icon: 'si:SiPlotly', color: '#7A76FF' },
        { name: 'Power BI', icon: 'vendor:powerbi.svg' },
        { name: 'Excel', icon: 'vendor:excel.svg' },
        { name: 'Jupyter', icon: 'si:SiJupyter', color: '#F37626' },
      ],
    },
    'data-engineering': {
      title: 'Data Engineering & Big Data',
      headerIcon: 'database',
      cols: 4,
      items: [
        { name: 'Snowflake', icon: 'si:SiSnowflake', color: '#29B5E8' },
        { name: 'Spark', icon: 'si:SiApachespark', color: '#E25A1C' },
        { name: 'PySpark', icon: 'composite:pyspark' },
        { name: 'Kafka', icon: 'si:SiApachekafka', color: '#F4F4F5' },
      ],
    },
    databases: {
      title: 'Databases',
      headerIcon: 'database',
      cols: 5,
      items: [
        { name: 'PostgreSQL', icon: 'si:SiPostgresql', color: '#4169E1' },
        { name: 'MySQL', icon: 'si:SiMysql', color: '#4479A1' },
        { name: 'MongoDB', icon: 'si:SiMongodb', color: '#47A248' },
        { name: 'SQLite', icon: 'si:SiSqlite', color: '#38BDF8' },
        { name: 'Supabase', icon: 'si:SiSupabase', color: '#3FCF8E' },
      ],
    },
    'cloud-aws': {
      title: 'Cloud (AWS)',
      headerIcon: 'server',
      cols: 5,
      items: [
        { name: 'AWS', icon: 'vendor:aws-dark.svg', wide: true },
        { name: 'S3', icon: 'vendor:amazons3.svg' },
        { name: 'EC2', icon: 'vendor:amazonec2.svg' },
        { name: 'Lambda', icon: 'vendor:awslambda.svg' },
        { name: 'IAM', icon: 'vendor:iam.svg' },
        { name: 'SageMaker', icon: 'vendor:sagemaker.svg' },
        { name: 'Bedrock', icon: 'vendor:bedrock.svg' },
        { name: 'ECR', icon: 'vendor:ecr.svg' },
        { name: 'CloudWatch', icon: 'vendor:cloudwatch.svg' },
      ],
    },
    'mlops-devops': {
      title: 'MLOps & DevOps',
      headerIcon: 'core',
      cols: 6,
      items: [
        { name: 'Docker', icon: 'si:SiDocker', color: '#2496ED' },
        { name: 'Docker Compose', icon: 'si:SiDocker', color: '#2496ED' },
        { name: 'Kubernetes', icon: 'si:SiKubernetes', color: '#326CE5' },
        { name: 'Terraform', icon: 'si:SiTerraform', color: '#844FBA' },
        { name: 'Git', icon: 'si:SiGit', color: '#F05032' },
        { name: 'GitHub', icon: 'si:SiGithub', color: '#F4F4F5' },
        { name: 'GitHub Actions', icon: 'si:SiGithubactions', color: '#2088FF' },
        { name: 'MLflow', icon: 'si:SiMlflow', color: '#0194E2' },
        { name: 'Prometheus', icon: 'si:SiPrometheus', color: '#E6522C' },
        { name: 'Grafana', icon: 'si:SiGrafana', color: '#F46800' },
        { name: 'Linux', icon: 'si:SiLinux', color: '#FCC624' },
      ],
    },
    backend: {
      title: 'Backend & APIs',
      headerIcon: 'flask',
      cols: 12,
      items: [
        { name: 'FastAPI', icon: 'si:SiFastapi', color: '#009688' },
        { name: 'Flask', icon: 'si:SiFlask', color: '#7ED0D8' },
        { name: 'Streamlit', icon: 'si:SiStreamlit', color: '#FF4B4B' },
        { name: 'React', icon: 'si:SiReact', color: '#61DAFB' },
        { name: 'Vite', icon: 'si:SiVite', color: '#BD7BFF' },
        { name: 'Celery', icon: 'si:SiCelery', color: '#37B24D' },
        { name: 'Redis', icon: 'si:SiRedis', color: '#FF4438' },
        { name: 'RabbitMQ', icon: 'si:SiRabbitmq', color: '#FF6600' },
        { name: 'WebSockets', icon: 'lucide:Wifi', color: THEME.lucide },
        { name: 'SSE', icon: 'lucide:Activity', color: THEME.lucide },
        { name: 'Nginx', icon: 'si:SiNginx', color: '#009639' },
        { name: 'REST APIs', icon: 'lucide:Globe', color: THEME.lucide },
      ],
    },
  },
  alsoFamiliarWith: [
    { name: 'Hadoop', icon: 'si:SiApachehadoop', color: '#66CCFF' },
    { name: 'Databricks', icon: 'si:SiDatabricks', color: '#FF3621' },
    { name: 'ONNX', icon: 'si:SiOnnx', color: '#3B82F6' },
    { name: 'RAGAS', icon: 'vendor:ragas.svg', lightenDark: true },
  ],
  softSkills: [
    { name: 'Leadership', icon: 'lucide:Crown', color: '#F5C16C' },
    { name: 'Creativity', icon: 'lucide:Lightbulb', color: THEME.lucide },
    { name: 'Problem Solving', icon: 'lucide:Puzzle', color: THEME.lucide },
    { name: 'Team Coordination', icon: 'lucide:Users', color: THEME.lucide },
    { name: 'Adaptability', icon: 'lucide:RefreshCw', color: THEME.lucide },
  ],
};

const iconReport = [];

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function namespaceIds(svgBody, prefix) {
  // Replace id="..." and references url(#...), href="#...", xlink:href="#..."
  const ids = new Set();
  svgBody.replace(/\bid=["']([^"']+)["']/g, (_, id) => {
    ids.add(id);
    return '';
  });
  let out = svgBody;
  for (const id of ids) {
    const safe = `${prefix}-${id}`;
    out = out.replace(new RegExp(`\\bid=(["'])${escapeRegExp(id)}\\1`, 'g'), `id="${safe}"`);
    out = out.replace(new RegExp(`url\\(#${escapeRegExp(id)}\\)`, 'g'), `url(#${safe})`);
    out = out.replace(new RegExp(`href=(["'])#${escapeRegExp(id)}\\1`, 'g'), `href="#${safe}"`);
  }
  return out;
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractSvgParts(rawSvg) {
  const vbMatch = rawSvg.match(/viewBox=["']([^"']+)["']/i);
  const wMatch = rawSvg.match(/\bwidth=["']([0-9.]+)/i);
  const hMatch = rawSvg.match(/\bheight=["']([0-9.]+)/i);
  const viewBox = vbMatch ? vbMatch[1] : `0 0 ${wMatch ? wMatch[1] : 24} ${hMatch ? hMatch[1] : 24}`;
  // Strip outer <svg ...> and </svg>, XML/DOCTYPE headers, comments, metadata, and xlink prefixes
  let inner = rawSvg
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
    .replace(/<title[\s\S]*?<\/title>/gi, '')
    .replace(/<desc[\s\S]*?<\/desc>/gi, '')
    .replace(/^[\s\S]*?<svg\b[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '')
    .replace(/\bxlink:href=/gi, 'href=')
    .replace(/(\d+\.\d{2})\d+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return { viewBox, inner };
}

function lightenDarkSvg(inner) {
  return inner
    .replace(/fill=["']#000(?:000)?["']/gi, 'fill="#e2e8f0"')
    .replace(/fill=["']#1[0-9a-f]{5}["']/gi, 'fill="#e2e8f0"')
    .replace(/fill=["']#231F20["']/gi, 'fill="#e2e8f0"')
    .replace(/stroke=["']#000(?:000)?["']/gi, 'stroke="#e2e8f0"')
    .replace(/fill:\s*#000(?:000)?/gi, 'fill:#e2e8f0')
    .replace(/currentColor/g, '#e2e8f0');
}

function renderSkillIcon(item, size, x, y, prefixSlug) {
  const spec = item.icon;
  const slug = `${prefixSlug}-${slugify(item.name)}`;
  let source = 'unknown';
  let fallback = false;

  if (spec.startsWith('si:')) {
    const compName = spec.slice(3);
    const Comp = SiIcons[compName];
    if (Comp) {
      const fill = item.color || '#f1f5f9';
      const markup = renderToStaticMarkup(React.createElement(Comp, { color: fill, size }));
      const { viewBox, inner } = extractSvgParts(markup);
      source = `portfolio:react-icons/si:${compName}`;
      iconReport.push({ name: item.name, source, fallback });
      return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${viewBox}" fill="${fill}">${namespaceIds(inner, slug)}</svg>`;
    }
  }

  if (spec.startsWith('lucide:')) {
    const compName = spec.slice(7);
    const Comp = LucideIcons[compName];
    if (Comp) {
      const stroke = item.color || THEME.lucide;
      const markup = renderToStaticMarkup(
        React.createElement(Comp, { color: stroke, size, strokeWidth: 1.75 })
      );
      const { viewBox, inner } = extractSvgParts(markup);
      source = `portfolio:lucide-react:${compName}`;
      fallback = true; // concept/generic lucide glyph
      iconReport.push({ name: item.name, source, fallback });
      return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${viewBox}" fill="none" stroke="${stroke}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${namespaceIds(inner, slug)}</svg>`;
    }
  }

  if (spec.startsWith('lobe:')) {
    const lobeName = spec.slice(5);
    const mod = LobeIcons[lobeName];
    const Comp = mod?.Color || mod;
    if (Comp) {
      let markup = renderToStaticMarkup(React.createElement(Comp, { size }));
      // Ensure monochrome marks (OpenAI, Cohere, LangSmith) are bright on dark navy
      if (item.color) {
        markup = markup
          .replace(/fill=["']currentColor["']/g, `fill="${item.color}"`)
          .replace(/fill=["']#000(?:000)?["']/gi, `fill="${item.color}"`)
          .replace(/fill=["']#1[0-9a-f]{5}["']/gi, `fill="${item.color}"`);
      }
      const { viewBox, inner } = extractSvgParts(markup);
      source = `portfolio:@lobehub/icons:${lobeName}`;
      iconReport.push({ name: item.name, source, fallback });
      const fillAttr = item.color ? ` fill="${item.color}"` : '';
      return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${viewBox}"${fillAttr}>${namespaceIds(inner, slug)}</svg>`;
    }
  }

  if (spec.startsWith('vendor:')) {
    const file = spec.slice(7);
    const fullPath = path.join(VENDOR_DIR, file);
    if (file.endsWith('.png')) {
      const b64 = fs.readFileSync(fullPath).toString('base64');
      source = `portfolio:vendor-png:${file}`;
      iconReport.push({ name: item.name, source, fallback });
      const cid = `clip-${slug}`;
      return `<defs><clipPath id="${cid}"><rect x="${x}" y="${y}" width="${size}" height="${size}" rx="8"/></clipPath></defs><image x="${x}" y="${y}" width="${size}" height="${size}" href="data:image/png;base64,${b64}" clip-path="url(#${cid})" preserveAspectRatio="xMidYMid meet"/>`;
    }
    const raw = fs.readFileSync(fullPath, 'utf8');
    let { viewBox, inner } = extractSvgParts(raw);
    if (item.lightenDark) inner = lightenDarkSvg(inner);
    source = `portfolio:vendor-svg:${file}`;
    iconReport.push({ name: item.name, source, fallback });
    const w = item.wide ? Math.round(size * 1.28) : size;
    const ox = item.wide ? x - Math.round((w - size) / 2) : x;
    const fillAttr = item.lightenDark ? ` fill="${item.color || '#e2e8f0'}"` : '';
    return `<svg x="${ox}" y="${y}" width="${w}" height="${size}" viewBox="${viewBox}"${fillAttr} preserveAspectRatio="xMidYMid meet">${namespaceIds(inner, slug)}</svg>`;
  }

  if (spec.startsWith('iconify:logos:')) {
    const iconName = spec.slice('iconify:logos:'.length);
    const iconData = getIconData(logosJson, iconName);
    if (iconData) {
      const renderData = iconToSVG(iconData, { height: size });
      const body = replaceIDs(renderData.body, `${slug}-`).replace(/(\d+\.\d)\d+/g, '$1');
      const vb = renderData.attributes.viewBox || `0 0 ${iconData.width || 256} ${iconData.height || 256}`;
      source = `@iconify-json/logos:${iconName}`;
      iconReport.push({ name: item.name, source, fallback });
      return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${vb}">${body}</svg>`;
    }
  }

  if (spec === 'composite:pyspark') {
    const sparkMarkup = renderToStaticMarkup(React.createElement(SiIcons.SiApachespark, { color: '#E25A1C', size }));
    const pyMarkup = renderToStaticMarkup(React.createElement(SiIcons.SiPython, { color: '#3776AB', size: 14 }));
    const sp = extractSvgParts(sparkMarkup);
    const py = extractSvgParts(pyMarkup);
    source = 'portfolio:composite:SiApachespark+SiPython';
    iconReport.push({ name: item.name, source, fallback });
    return [
      `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${sp.viewBox}" fill="#E25A1C">${namespaceIds(sp.inner, slug + '-sp')}</svg>`,
      `<rect x="${x + size - 15}" y="${y + size - 15}" width="16" height="16" rx="4" fill="#0a0e18" stroke="#8b7cf6" stroke-opacity="0.4" stroke-width="0.8"/>`,
      `<svg x="${x + size - 14}" y="${y + size - 14}" width="14" height="14" viewBox="${py.viewBox}" fill="#3776AB">${namespaceIds(py.inner, slug + '-py')}</svg>`,
    ].join('');
  }

  // Fallback lucide glyph
  const Comp = LucideIcons.Code2;
  const markup = renderToStaticMarkup(React.createElement(Comp, { color: THEME.lucide, size, strokeWidth: 1.75 }));
  const { viewBox, inner } = extractSvgParts(markup);
  iconReport.push({ name: item.name, source: 'fallback:lucide:Code2', fallback: true });
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${viewBox}">${namespaceIds(inner, slug)}</svg>`;
}

function wrapLabel(text, maxChars = 11) {
  if (text.length <= maxChars) return [text];
  if (text.includes(' ')) {
    const parts = text.split(' ');
    if (parts.length === 2) return parts;
    const mid = Math.ceil(parts.length / 2);
    return [parts.slice(0, mid).join(' '), parts.slice(mid).join(' ')];
  }
  if (text === 'LoRA/PEFT') return ['LoRA/', 'PEFT'];
  if (text === 'scikit-learn') return ['scikit-', 'learn'];
  return [text];
}

function renderCard({ id, category, x, y, width, height, cardIndex }) {
  const padX = 16;
  const padTop = 14;
  const headerH = 26;
  const innerW = width - padX * 2;
  const cols = category.cols;
  const rowsCount = Math.ceil(category.items.length / cols);
  const colW = innerW / cols;
  const iconSize = cols >= 10 ? 34 : 38;
  const rowH = cols >= 10 ? 72 : 76;
  const gridTop = y + padTop + headerH + 8;

  const words = category.title.split(' ');
  const firstWord = words[0];
  const restWords = words.slice(1).join(' ');
  const headerPath = HEADER_ICONS[category.headerIcon] || HEADER_ICONS.layers;

  const cardDelay = (cardIndex * 0.08).toFixed(2);
  const sweepId = `sweep-${id}`;
  const cardBgId = `bg-${id}`;

  const cells = category.items
    .map((item, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      // Center incomplete last row when 2 rows (looks cleaner, matches portfolio)
      const itemsInThisRow = r === rowsCount - 1 ? category.items.length - r * cols : cols;
      const rowOffsetX = itemsInThisRow < cols ? ((cols - itemsInThisRow) * colW) / 2 : 0;
      const cx = Math.round(x + padX + rowOffsetX + c * colW + colW / 2);
      const cy = Math.round(gridTop + r * rowH);
      const ix = Math.round(cx - iconSize / 2);
      const iy = cy;
      const iconSvg = renderSkillIcon(item, iconSize, ix, iy, id);
      const lines = wrapLabel(item.name, cols >= 10 ? 10 : 11);
      const labelY = iy + iconSize + 15;
      const labelMarkup =
        lines.length === 1
          ? `<text x="${cx}" y="${labelY}" text-anchor="middle" font-family="${THEME.sans}" font-size="11.5" font-weight="600" fill="${THEME.label}">${esc(lines[0])}</text>`
          : `<text x="${cx}" y="${labelY - 1}" text-anchor="middle" font-family="${THEME.sans}" font-size="11" font-weight="600" fill="${THEME.label}">${esc(lines[0])}</text>` +
            `<text x="${cx}" y="${labelY + 11}" text-anchor="middle" font-family="${THEME.sans}" font-size="11" font-weight="600" fill="${THEME.label}">${esc(lines[1])}</text>`;
      const itemDelay = (cardIndex * 0.08 + 0.1 + idx * 0.03).toFixed(2);
      return `    <g class="fade-item" opacity="0">
      <animate attributeName="opacity" from="0" to="1" dur="0.35s" begin="${itemDelay}s" fill="freeze"/>
      ${iconSvg}
      ${labelMarkup}
    </g>`;
    })
    .join('\n');

  return `  <defs>
    <linearGradient id="${cardBgId}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${THEME.cardTop}"/>
      <stop offset="100%" stop-color="${THEME.cardFill}"/>
    </linearGradient>
    <linearGradient id="${sweepId}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${THEME.cardBorder}" stop-opacity="0"/>
      <stop offset="45%" stop-color="${THEME.lavender}" stop-opacity="0.85">
        <animate attributeName="offset" values="-0.2;1.2" dur="6s" repeatCount="indefinite"/>
      </stop>
      <stop offset="100%" stop-color="${THEME.cardBorder}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <g class="fade-card" opacity="0">
    <animate attributeName="opacity" from="0" to="1" dur="0.45s" begin="${cardDelay}s" fill="freeze"/>
    <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="18" fill="url(#${cardBgId})" stroke="${THEME.cardBorder}" stroke-opacity="0.45" stroke-width="1.2"/>
    <line x1="${x + 18}" y1="${y + 0.6}" x2="${x + width - 18}" y2="${y + 0.6}" stroke="url(#${sweepId})" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="${x + padX}" y="${y + padTop}" width="24" height="24" rx="7" fill="${THEME.pillFill}" stroke="${THEME.cardBorder}" stroke-opacity="0.4" stroke-width="1"/>
    <svg x="${x + padX + 4}" y="${y + padTop + 4}" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${THEME.lavender}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="${headerPath}"/>
    </svg>
    <text x="${x + padX + 32}" y="${y + padTop + 17}" font-family="${THEME.serif}" font-size="15" font-weight="700">
      <tspan fill="${THEME.lavender}">${esc(firstWord)}</tspan>${restWords ? `<tspan fill="${THEME.white}"> ${esc(restWords)}</tspan>` : ''}
    </text>
${cells}
  </g>`;
}

function calcCardHeight(cat) {
  const rowsCount = Math.ceil(cat.items.length / cat.cols);
  const rowH = cat.cols >= 10 ? 72 : 76;
  return 14 + 26 + 8 + rowsCount * rowH + 14;
}

function wrapSvg({ width, height, title, desc, body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
  <title>${esc(title)}</title>
  <desc>${esc(desc)}</desc>
  <style>
    @media (prefers-reduced-motion: reduce) {
      .fade-card, .fade-item { opacity: 1 !important; }
      * { animation: none !important; }
    }
  </style>
${body}
</svg>\n`;
}

function writeOut(filename, content) {
  const outPath = path.join(OUT_DIR, filename);
  fs.writeFileSync(outPath, content, 'utf8');
  return fs.statSync(outPath).size;
}

// 1. skills-header.svg
function buildSkillsHeader() {
  const body = `  <defs>
    <linearGradient id="hdr-line" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${THEME.lavender}" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="${THEME.cardBorder}" stop-opacity="0.05"/>
    </linearGradient>
  </defs>
  <rect x="1" y="5" width="176" height="34" rx="17" fill="${THEME.pillFill}" stroke="${THEME.cardBorder}" stroke-opacity="0.5" stroke-width="1.2"/>
  <circle cx="20" cy="22" r="11" fill="#0f1428" stroke="${THEME.cardBorder}" stroke-opacity="0.45" stroke-width="1"/>
  <svg x="13" y="15" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${THEME.lavender}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
    <path d="${HEADER_ICONS.layers}"/>
  </svg>
  <text x="38" y="27" font-family="${THEME.serif}" font-size="16" font-weight="700">
    <tspan fill="${THEME.white}">Skills &amp; </tspan><tspan fill="${THEME.lavender}">Tools</tspan>
  </text>
  <line x1="190" y1="22" x2="898" y2="22" stroke="url(#hdr-line)" stroke-width="1.4" stroke-dasharray="708" stroke-dashoffset="708" stroke-linecap="round">
    <animate attributeName="stroke-dashoffset" from="708" to="0" dur="1.1s" fill="freeze"/>
  </line>`;
  return writeOut(
    'skills-header.svg',
    wrapSvg({
      width: 900,
      height: 44,
      title: 'Skills & Tools',
      desc: 'Portfolio-styled Skills & Tools section header',
      body,
    })
  );
}

// 2. Two-column rows (row-1..row-6)
function buildTwoColRow(filename, leftId, rightId) {
  const left = SKILLS.categories[leftId];
  const right = SKILLS.categories[rightId];
  const h = Math.max(calcCardHeight(left), calcCardHeight(right));
  const w = 442;
  const gap = 16;
  const body = [
    renderCard({ id: leftId, category: left, x: 0, y: 0, width: w, height: h, cardIndex: 0 }),
    renderCard({ id: rightId, category: right, x: w + gap, y: 0, width: w, height: h, cardIndex: 1 }),
  ].join('\n');
  const allNames = [...left.items, ...right.items].map((i) => i.name).join(', ');
  return writeOut(
    filename,
    wrapSvg({
      width: 900,
      height: h,
      title: `${left.title} and ${right.title}`,
      desc: allNames,
      body,
    })
  );
}

// 3. row-5.svg: Data Science & Analytics (left) | Data Engineering + Databases (right stacked)
function buildRow5() {
  const left = SKILLS.categories['data-science'];
  const topR = SKILLS.categories['data-engineering'];
  const botR = SKILLS.categories['databases'];
  const gap = 16;
  const topH = calcCardHeight(topR);
  const botH = calcCardHeight(botR);
  const leftH = Math.max(calcCardHeight(left), topH + gap + botH);
  const adjustedBotH = leftH - topH - gap;
  const w = 442;
  const body = [
    renderCard({ id: 'data-science', category: left, x: 0, y: 0, width: w, height: leftH, cardIndex: 0 }),
    renderCard({ id: 'data-engineering', category: topR, x: w + gap, y: 0, width: w, height: topH, cardIndex: 1 }),
    renderCard({ id: 'databases', category: botR, x: w + gap, y: topH + gap, width: w, height: adjustedBotH, cardIndex: 2 }),
  ].join('\n');
  const allNames = [...left.items, ...topR.items, ...botR.items].map((i) => i.name).join(', ');
  return writeOut(
    'row-5.svg',
    wrapSvg({
      width: 900,
      height: leftH,
      title: `${left.title}, ${topR.title}, and ${botR.title}`,
      desc: allNames,
      body,
    })
  );
}

// 4. row-7.svg: Backend & APIs full width
function buildRow7() {
  const cat = SKILLS.categories.backend;
  const h = calcCardHeight(cat);
  const body = renderCard({ id: 'backend', category: cat, x: 0, y: 0, width: 900, height: h, cardIndex: 0 });
  return writeOut(
    'row-7.svg',
    wrapSvg({
      width: 900,
      height: h,
      title: cat.title,
      desc: cat.items.map((i) => i.name).join(', '),
      body,
    })
  );
}

// 5. pills.svg: Also familiar with + Soft skills
function buildPills() {
  const renderPillRow = (label, items, y, rowIdx) => {
    const startX = 164;
    let curX = startX;
    const pills = items
      .map((item, idx) => {
        const textW = item.name.length * 6.7;
        const pillW = Math.round(32 + textW + 12);
        const px = curX;
        curX += pillW + 8;
        const iconSvg = renderSkillIcon(item, 17, px + 10, y + 7, `pill-${rowIdx}`);
        const delay = (rowIdx * 0.1 + idx * 0.04).toFixed(2);
        return `    <g class="fade-item" opacity="0">
      <animate attributeName="opacity" from="0" to="1" dur="0.35s" begin="${delay}s" fill="freeze"/>
      <rect x="${px}" y="${y}" width="${pillW}" height="31" rx="15.5" fill="${THEME.pillFill}" stroke="${THEME.cardBorder}" stroke-opacity="0.45" stroke-width="1"/>
      ${iconSvg}
      <text x="${px + 32}" y="${y + 19.5}" font-family="${THEME.sans}" font-size="11.5" font-weight="600" fill="${THEME.label}">${esc(item.name)}</text>
    </g>`;
      })
      .join('\n');

    return `  <g>
    <text x="12" y="${y + 20}" font-family="${THEME.serif}" font-size="13" font-weight="700">
      <tspan fill="${THEME.lavender}">${esc(label)}</tspan><tspan fill="${THEME.muted}"> &gt;&gt;&gt;</tspan>
    </text>
${pills}
  </g>`;
  };

  const body = [
    renderPillRow('Also familiar with', SKILLS.alsoFamiliarWith, 8, 0),
    renderPillRow('Soft skills', SKILLS.softSkills, 50, 1),
  ].join('\n');

  const desc = [
    'Also familiar with: ' + SKILLS.alsoFamiliarWith.map((i) => i.name).join(', '),
    'Soft skills: ' + SKILLS.softSkills.map((i) => i.name).join(', '),
  ].join('; ');

  return writeOut(
    'pills.svg',
    wrapSvg({
      width: 900,
      height: 92,
      title: 'Also familiar with and Soft skills',
      desc,
      body,
    })
  );
}

// 6. Upgraded stack-marquee.svg (logo + label chips, seamless loop)
function buildMarquee() {
  const featured = [
    { name: 'MCP', icon: 'si:SiModelcontextprotocol', color: '#F4F4F5' },
    { name: 'Claude', icon: 'si:SiAnthropic', color: '#E6D8C8' },
    { name: 'OpenAI', icon: 'lobe:OpenAI', color: '#F8FAFC' },
    { name: 'Gemini', icon: 'si:SiGooglegemini', color: '#8E75B2' },
    { name: 'PyTorch', icon: 'si:SiPytorch', color: '#EE4C2C' },
    { name: 'LangGraph', icon: 'si:SiLanggraph', color: '#3DDC97' },
    { name: 'FastAPI', icon: 'si:SiFastapi', color: '#009688' },
    { name: 'Qdrant', icon: 'si:SiQdrant', color: '#DC244C' },
    { name: 'ChromaDB', icon: 'vendor:chroma.svg' },
    { name: 'YOLO', icon: 'si:SiYolo', color: '#4C6FFF' },
    { name: 'SHAP', icon: 'lucide:ChartPie', color: THEME.lucide },
    { name: 'Docker', icon: 'si:SiDocker', color: '#2496ED' },
    { name: 'Kubernetes', icon: 'si:SiKubernetes', color: '#326CE5' },
    { name: 'PostgreSQL', icon: 'si:SiPostgresql', color: '#4169E1' },
  ];

  let totalW = 0;
  const chipSpecs = featured.map((item) => {
    const w = Math.round(36 + item.name.length * 7.5 + 14);
    const spec = { item, x: totalW, w };
    totalW += w + 12;
    return spec;
  });

  const renderTrack = (copyIdx) =>
    chipSpecs
      .map(({ item, x, w }) => {
        const iconSvg = renderSkillIcon(item, 18, x + 10, 7, `mq-${copyIdx}`);
        return `<g>
        <rect x="${x}" y="0" width="${w}" height="32" rx="16" fill="${THEME.pillFill}" stroke="${THEME.cardBorder}" stroke-opacity="0.45" stroke-width="1"/>
        ${iconSvg}
        <text x="${x + 34}" y="20" font-family="${THEME.sans}" font-size="12" font-weight="600" fill="${THEME.label}">${esc(item.name)}</text>
      </g>`;
      })
      .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="44" viewBox="0 0 900 44" role="img">
  <title>Core Technology Stack Marquee</title>
  <desc>${esc(featured.map((i) => i.name).join(', '))}</desc>
  <style>
    .track { animation: mq 34s linear infinite; }
    @keyframes mq { from { transform: translateX(0); } to { transform: translateX(-${totalW}px); } }
    @media (prefers-reduced-motion: reduce) { .track { animation: none !important; } }
  </style>
  <defs>
    <clipPath id="mq-clip"><rect x="0" y="0" width="900" height="44" rx="12"/></clipPath>
    <linearGradient id="mq-fade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#0d1117" stop-opacity="1"/>
      <stop offset="6%" stop-color="#0d1117" stop-opacity="0"/>
      <stop offset="94%" stop-color="#0d1117" stop-opacity="0"/>
      <stop offset="100%" stop-color="#0d1117" stop-opacity="1"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#mq-clip)">
    <g class="track" transform="translate(0,6)">
      <g transform="translate(0,6)">${renderTrack(0)}</g>
      <g transform="translate(${totalW},6)">${renderTrack(1)}</g>
    </g>
    <rect x="0" y="0" width="900" height="44" fill="url(#mq-fade)" pointer-events="none"/>
  </g>
</svg>\n`;
  fs.writeFileSync(MARQUEE_OUT, svg, 'utf8');
  return fs.statSync(MARQUEE_OUT).size;
}

const sizes = {
  'skills-header.svg': buildSkillsHeader(),
  'row-1.svg': buildTwoColRow('row-1.svg', 'languages', 'cs-fundamentals'),
  'row-2.svg': buildTwoColRow('row-2.svg', 'nlp-speech', 'computer-vision'),
  'row-3.svg': buildTwoColRow('row-3.svg', 'ml-dl', 'genai'),
  'row-4.svg': buildTwoColRow('row-4.svg', 'agentic', 'rag'),
  'row-5.svg': buildRow5(),
  'row-6.svg': buildTwoColRow('row-6.svg', 'cloud-aws', 'mlops-devops'),
  'row-7.svg': buildRow7(),
  'pills.svg': buildPills(),
  'stack-marquee.svg': buildMarquee(),
};

// Deduplicate iconReport for the 117 unique skills (marquee repeats 14)
const uniqueReport = [];
const seen = new Set();
for (const entry of iconReport) {
  if (!seen.has(entry.name)) {
    seen.add(entry.name);
    uniqueReport.push(entry);
  }
}
fs.writeFileSync(REPORT_OUT, JSON.stringify({ totalUnique: uniqueReport.length, items: uniqueReport }, null, 2));

console.log('Generated skills SVGs:');
for (const [k, v] of Object.entries(sizes)) {
  console.log(`  ${k.padEnd(22)} ${v} bytes`);
}
console.log(`Unique technologies rendered: ${uniqueReport.length}`);
