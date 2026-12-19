/**
 * build_skills.mjs — Generates GitHub README skillicons-style animated SVGs (dark & light themes).
 *
 * HOW TO ADD A NEW TECHNOLOGY (1 line):
 *   Add an item to the target category in `SKILLS.categories` below:
 *     { name: 'Tool Name', icon: 'sk:slug' | 'lg:slug' | 'dv:slug' | 'si:slug' | 'lu:slug' | 'vendor:file' | 'lobe:Name' | 'composite:pyspark', accent: '#HEX', color: '#HEX' }
 *   Then run:
 *     node scripts/build_skills.mjs
 *
 * HOW TO BUMP CACHE VERSION:
 *   After regenerating SVGs, increment `?v=1` -> `?v=2` on the raw.githubusercontent.com URLs
 *   in README.md so GitHub's camo image proxy fetches the updated SVGs.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as LobeIcons from '@lobehub/icons';
import { getIconData, iconToSVG, replaceIDs } from '@iconify/utils';
import skillIconsJson from '@iconify-json/skill-icons/icons.json' with { type: 'json' };
import logosJson from '@iconify-json/logos/icons.json' with { type: 'json' };
import deviconJson from '@iconify-json/devicon/icons.json' with { type: 'json' };
import simpleIconsJson from '@iconify-json/simple-icons/icons.json' with { type: 'json' };
import lucideJson from '@iconify-json/lucide/icons.json' with { type: 'json' };

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'skills');
const VENDOR_DIR = path.join(__dirname, 'vendor-icons');
const REPORT_OUT = path.join(__dirname, 'icon-report.json');

fs.mkdirSync(OUT_DIR, { recursive: true });

const SANS = "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";
const TILE_BG = '#242938';
const LUCIDE_COLOR = '#a5a0f8';

const THEMES = {
  dark: {
    pageBg: '#0d1117',
    cardBg: '#111827',
    cardBorder: '#1f2a3a',
    title: '#e6edf3',
    label: '#8b949e',
    lineBase: '#30363d',
    lineGlow: '#58a6ff',
  },
  light: {
    pageBg: '#ffffff',
    cardBg: '#f6f8fa',
    cardBorder: '#d0d7de',
    title: '#1f2328',
    label: '#59636e',
    lineBase: '#d0d7de',
    lineGlow: '#0969da',
  },
};

export const SKILLS = {
  categories: [
    {
      slug: 'languages',
      title: 'Languages',
      items: [
        { name: 'Python', icon: 'sk:python-dark', accent: '#3776AB' },
        { name: 'SQL', icon: 'lu:database', accent: '#a5a0f8' },
        { name: 'C', icon: 'sk:c', accent: '#A8B9CC' },
        { name: 'JavaScript', icon: 'sk:javascript', accent: '#F7DF1E' },
        { name: 'TypeScript', icon: 'sk:typescript', accent: '#3178C6' },
        { name: 'Bash', icon: 'sk:bash-dark', accent: '#4EAA25' },
      ],
    },
    {
      slug: 'cs-fundamentals',
      title: 'CS Fundamentals',
      items: [
        { name: 'DSA', icon: 'lu:binary', accent: '#a5a0f8' },
        { name: 'OOP', icon: 'lu:boxes', accent: '#a5a0f8' },
        { name: 'Sys Design', icon: 'lu:workflow', accent: '#a5a0f8' },
        { name: 'DBMS', icon: 'lu:database', accent: '#a5a0f8' },
        { name: 'OS', icon: 'lu:cpu', accent: '#a5a0f8' },
        { name: 'Networks', icon: 'lu:network', accent: '#a5a0f8' },
      ],
    },
    {
      slug: 'nlp-speech',
      title: 'NLP & Speech',
      items: [
        { name: 'spaCy', icon: 'si:spacy', color: '#09A3D6', accent: '#09A3D6' },
        { name: 'NLTK', icon: 'lu:languages', accent: '#a5a0f8' },
        { name: 'SBERT', icon: 'lu:text-search', accent: '#a5a0f8' },
        { name: 'Whisper', icon: 'lu:audio-lines', accent: '#a5a0f8' },
        { name: 'STT', icon: 'lu:mic', accent: '#a5a0f8' },
        { name: 'TTS', icon: 'lu:volume-2', accent: '#a5a0f8' },
      ],
    },
    {
      slug: 'ml-dl',
      title: 'Machine Learning & Deep Learning',
      items: [
        { name: 'PyTorch', icon: 'sk:pytorch-dark', accent: '#EE4C2C' },
        { name: 'TensorFlow', icon: 'sk:tensorflow-dark', accent: '#FF6F00' },
        { name: 'Keras', icon: 'si:keras', color: '#D00000', accent: '#D00000' },
        { name: 'Transformers', icon: 'dv:huggingface', accent: '#FFD21E' },
        { name: 'scikit-learn', icon: 'si:scikitlearn', color: '#F7931E', accent: '#F7931E' },
        { name: 'XGBoost', icon: 'vendor:xgboost.svg', accent: '#1A74E8' },
        { name: 'SHAP', icon: 'lu:chart-pie', accent: '#a5a0f8' },
        { name: 'Optuna', icon: 'vendor:optuna.svg', accent: '#38BDF8' },
        { name: 'CUDA', icon: 'si:nvidia', color: '#76B900', accent: '#76B900' },
        { name: 'LoRA/PEFT', icon: 'lu:sliders-horizontal', accent: '#a5a0f8' },
      ],
    },
    {
      slug: 'computer-vision',
      title: 'Computer Vision',
      items: [
        { name: 'OpenCV', icon: 'sk:opencv-dark', accent: '#5C3EE8' },
        { name: 'YOLO', icon: 'si:yolo', color: '#4C6FFF', accent: '#4C6FFF' },
        { name: 'InsightFace', icon: 'lu:scan-face', accent: '#a5a0f8' },
        { name: 'MediaPipe', icon: 'lu:focus', accent: '#0097A7' },
      ],
    },
    {
      slug: 'genai',
      title: 'Generative AI & LLMs',
      items: [
        { name: 'Claude', icon: 'si:claude', color: '#D97757', accent: '#D97757' },
        { name: 'OpenAI', icon: 'lobe:OpenAI', color: '#F8FAFC', accent: '#F8FAFC' },
        { name: 'Gemini', icon: 'dv:gemini', accent: '#8E75B2' },
        { name: 'Cohere', icon: 'lobe:Cohere', color: '#D97757', accent: '#D97757' },
        { name: 'Groq', icon: 'vendor:groq.svg', color: '#F55036', lightenDark: true, accent: '#F55036' },
        { name: 'Ollama', icon: 'si:ollama', color: '#F4F4F5', accent: '#F4F4F5' },
        { name: 'vLLM', icon: 'si:vllm', color: '#7C6CFF', accent: '#7C6CFF' },
        { name: 'HF', icon: 'si:huggingface', color: '#FFD21E', accent: '#FFD21E' },
        { name: 'Prompting', icon: 'lu:sparkles', accent: '#a5a0f8' },
      ],
    },
    {
      slug: 'data-engineering',
      title: 'Data Engineering & Big Data',
      items: [
        { name: 'Snowflake', icon: 'si:snowflake', color: '#29B5E8', accent: '#29B5E8' },
        { name: 'Spark', icon: 'lg:spark', accent: '#E25A1C' },
        { name: 'PySpark', icon: 'composite:pyspark', accent: '#E25A1C' },
        { name: 'Kafka', icon: 'sk:kafka', accent: '#F4F4F5' },
      ],
    },
    {
      slug: 'agentic',
      title: 'Agentic AI & Multi-Agent',
      items: [
        { name: 'LangChain', icon: 'si:langchain', color: '#7FC8FF', accent: '#7FC8FF' },
        { name: 'LangGraph', icon: 'si:langgraph', color: '#3DDC97', accent: '#3DDC97' },
        { name: 'LlamaIndex', icon: 'lobe:LlamaIndex', accent: '#C4B5FD' },
        { name: 'CrewAI', icon: 'si:crewai', color: '#F4F4F5', accent: '#F4F4F5' },
        { name: 'MCP', icon: 'si:modelcontextprotocol', color: '#F4F4F5', accent: '#F4F4F5' },
        { name: 'Pydantic', icon: 'si:pydantic', color: '#E92063', accent: '#E92063' },
        { name: 'n8n', icon: 'si:n8n', color: '#EA4B71', accent: '#EA4B71' },
        { name: 'Flowise', icon: 'lu:git-branch', accent: '#a5a0f8' },
        { name: 'LangSmith', icon: 'lobe:LangSmith', color: '#5EEAD4', accent: '#5EEAD4' },
        { name: 'Tool Calling', icon: 'lu:wrench', accent: '#a5a0f8' },
        { name: 'Strands Agents', icon: 'lu:waypoints', accent: '#a5a0f8' },
      ],
    },
    {
      slug: 'rag',
      title: 'RAG & Vector Search',
      items: [
        { name: 'Qdrant', icon: 'si:qdrant', color: '#DC244C', accent: '#DC244C' },
        { name: 'ChromaDB', icon: 'vendor:chroma.svg', accent: '#F59E0B' },
        { name: 'Pinecone', icon: 'vendor:pinecone.svg', color: '#E2E8F0', lightenDark: true, accent: '#E2E8F0' },
        { name: 'FAISS', icon: 'si:meta', color: '#0081FB', accent: '#0081FB' },
        { name: 'pgvector', icon: 'si:postgresql', color: '#4169E1', accent: '#4169E1' },
        { name: 'Hybrid Search', icon: 'lu:blend', accent: '#a5a0f8' },
      ],
    },
    {
      slug: 'data-science',
      title: 'Data Science & Analytics',
      items: [
        { name: 'Pandas', icon: 'si:pandas', color: '#C4B5FD', accent: '#C4B5FD' },
        { name: 'NumPy', icon: 'si:numpy', color: '#6CB6E3', accent: '#6CB6E3' },
        { name: 'SciPy', icon: 'si:scipy', color: '#8CAAE6', accent: '#8CAAE6' },
        { name: 'Matplotlib', icon: 'vendor:matplotlib.svg', accent: '#11557C' },
        { name: 'Seaborn', icon: 'lg:seaborn', accent: '#4C72B0' },
        { name: 'Plotly', icon: 'si:plotly', color: '#7A76FF', accent: '#7A76FF' },
        { name: 'Power BI', icon: 'vendor:powerbi.svg', accent: '#F2C811' },
        { name: 'Excel', icon: 'vendor:excel.svg', accent: '#217346' },
        { name: 'Jupyter', icon: 'lg:jupyter', accent: '#F37626' },
      ],
    },
    {
      slug: 'databases',
      title: 'Databases',
      items: [
        { name: 'PostgreSQL', icon: 'sk:postgresql-dark', accent: '#4169E1' },
        { name: 'MySQL', icon: 'sk:mysql-dark', accent: '#4479A1' },
        { name: 'MongoDB', icon: 'sk:mongodb', accent: '#47A248' },
        { name: 'SQLite', icon: 'sk:sqlite', accent: '#38BDF8' },
        { name: 'Supabase', icon: 'sk:supabase-dark', accent: '#3FCF8E' },
      ],
    },
    {
      slug: 'cloud-aws',
      title: 'Cloud (AWS)',
      items: [
        { name: 'AWS', icon: 'sk:aws-dark', accent: '#FF9900' },
        { name: 'S3', icon: 'vendor:amazons3.svg', accent: '#569A31' },
        { name: 'EC2', icon: 'vendor:amazonec2.svg', accent: '#FF9900' },
        { name: 'Lambda', icon: 'vendor:awslambda.svg', accent: '#FF9900' },
        { name: 'IAM', icon: 'vendor:iam.svg', accent: '#DD344C' },
        { name: 'SageMaker', icon: 'vendor:sagemaker.svg', accent: '#01A88D' },
        { name: 'Bedrock', icon: 'vendor:bedrock.svg', accent: '#01A88D' },
        { name: 'ECR', icon: 'vendor:ecr.svg', accent: '#FF9900' },
        { name: 'CloudWatch', icon: 'vendor:cloudwatch.svg', accent: '#E7157B' },
      ],
    },
    {
      slug: 'backend',
      title: 'Backend & APIs',
      items: [
        { name: 'FastAPI', icon: 'sk:fastapi', accent: '#009688' },
        { name: 'Flask', icon: 'sk:flask-dark', accent: '#7ED0D8' },
        { name: 'Streamlit', icon: 'dv:streamlit', accent: '#FF4B4B' },
        { name: 'React', icon: 'sk:react-dark', accent: '#61DAFB' },
        { name: 'Vite', icon: 'sk:vite-dark', accent: '#BD7BFF' },
        { name: 'Celery', icon: 'si:celery', color: '#37B24D', accent: '#37B24D' },
        { name: 'Redis', icon: 'sk:redis-dark', accent: '#FF4438' },
        { name: 'RabbitMQ', icon: 'sk:rabbitmq-dark', accent: '#FF6600' },
        { name: 'WebSockets', icon: 'lu:wifi', accent: '#a5a0f8' },
        { name: 'SSE', icon: 'lu:activity', accent: '#a5a0f8' },
        { name: 'Nginx', icon: 'sk:nginx', accent: '#009639' },
        { name: 'REST APIs', icon: 'lu:globe', accent: '#a5a0f8' },
      ],
    },
    {
      slug: 'mlops-devops',
      title: 'MLOps & DevOps',
      items: [
        { name: 'Docker', icon: 'sk:docker', accent: '#2496ED' },
        { name: 'Docker Compose', icon: 'sk:docker', accent: '#2496ED' },
        { name: 'Kubernetes', icon: 'sk:kubernetes', accent: '#326CE5' },
        { name: 'Terraform', icon: 'sk:terraform-dark', accent: '#844FBA' },
        { name: 'Git', icon: 'sk:git', accent: '#F05032' },
        { name: 'GitHub', icon: 'sk:github-dark', accent: '#F4F4F5' },
        { name: 'GitHub Actions', icon: 'sk:githubactions-dark', accent: '#2088FF' },
        { name: 'MLflow', icon: 'si:mlflow', color: '#0194E2', accent: '#0194E2' },
        { name: 'Prometheus', icon: 'sk:prometheus', accent: '#E6522C' },
        { name: 'Grafana', icon: 'sk:grafana-dark', accent: '#F46800' },
        { name: 'Linux', icon: 'sk:linux-dark', accent: '#FCC624' },
      ],
    },
    {
      slug: 'also-familiar',
      title: 'Also Familiar With',
      items: [
        { name: 'Hadoop', icon: 'si:apachehadoop', color: '#66CCFF', accent: '#66CCFF' },
        { name: 'Databricks', icon: 'si:databricks', color: '#FF3621', accent: '#FF3621' },
        { name: 'ONNX', icon: 'si:onnx', color: '#3B82F6', accent: '#3B82F6' },
        { name: 'RAGAS', icon: 'vendor:ragas.svg', color: '#E2E8F0', lightenDark: true, accent: '#a5a0f8' },
      ],
    },
    {
      slug: 'soft-skills',
      title: 'Soft Skills',
      items: [
        { name: 'Leadership', icon: 'lu:crown', color: '#F5C16C', accent: '#F5C16C' },
        { name: 'Creativity', icon: 'lu:lightbulb', accent: '#a5a0f8' },
        { name: 'Problem Solving', icon: 'lu:puzzle', accent: '#a5a0f8' },
        { name: 'Team Coordination', icon: 'lu:users', accent: '#a5a0f8' },
        { name: 'Adaptability', icon: 'lu:refresh-cw', accent: '#a5a0f8' },
      ],
    },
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

function hashSlug(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function namespaceIds(svgBody, prefix) {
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

function extractSvgParts(rawSvg) {
  const vbMatch = rawSvg.match(/viewBox=["']([^"']+)["']/i);
  const wMatch = rawSvg.match(/\bwidth=["']([0-9.]+)/i);
  const hMatch = rawSvg.match(/\bheight=["']([0-9.]+)/i);
  const viewBox = vbMatch ? vbMatch[1] : `0 0 ${wMatch ? wMatch[1] : 24} ${hMatch ? hMatch[1] : 24}`;
  let inner = rawSvg
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
    .replace(/<title[\s\S]*?<\/title>/gi, '')
    .replace(/<desc[\s\S]*?<\/desc>/gi, '')
    .replace(/^[\s\S]*?<svg\b[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '')
    .replace(/\sxmlns(?::xlink)?=["'][^"']*["']/gi, '')
    .replace(/\bxlink:href=/gi, 'href=')
    .replace(/(\d+\.\d)\d+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return { viewBox, inner };
}

function lightenDarkSvg(inner, targetHex = '#e2e8f0') {
  return inner
    .replace(/fill=["']#000(?:000)?["']/gi, `fill="${targetHex}"`)
    .replace(/fill=["']#1[0-9a-f]{5}["']/gi, `fill="${targetHex}"`)
    .replace(/fill=["']#231F20["']/gi, `fill="${targetHex}"`)
    .replace(/stroke=["']#000(?:000)?["']/gi, `stroke="${targetHex}"`)
    .replace(/fill:\s*#000(?:000)?/gi, `fill:${targetHex}`)
    .replace(/currentColor/g, targetHex);
}

/**
 * Renders a 64x64 (or `tileSize`) rounded-square tile at (x, y).
 * - skill-icons: uses ready-made tile SVG scaled to tileSize.
 * - others: draws #242938 rounded square (rx = 0.234 * tileSize) + centered logo at 60% size.
 */
function renderTileInner(item, tileSize, x, y, prefixSlug) {
  const spec = item.icon;
  const slug = `${prefixSlug}-${slugify(item.name)}`;
  const rx = Math.round(tileSize * 0.234); // 15 for 64, 10 for 44
  const logoSize = Math.round(tileSize * 0.6); // 38 for 64, 26 for 44
  const lx = x + Math.round((tileSize - logoSize) / 2);
  const ly = y + Math.round((tileSize - logoSize) / 2);

  // 1. skill-icons ready-made tile
  if (spec.startsWith('sk:')) {
    const iconName = spec.slice(3);
    const data = getIconData(skillIconsJson, iconName);
    if (data) {
      const rendered = iconToSVG(data, { height: tileSize });
      const body = replaceIDs(rendered.body, `${slug}-`).replace(/(\d+\.\d)\d+/g, '$1');
      const vb = rendered.attributes.viewBox || `0 0 ${data.width || 256} ${data.height || 256}`;
      iconReport.push({ name: item.name, source: `skill-icons:${iconName}`, fallback: false });
      return `<svg x="${x}" y="${y}" width="${tileSize}" height="${tileSize}" viewBox="${vb}">${body}</svg>`;
    }
  }

  const baseRect = `<rect x="${x}" y="${y}" width="${tileSize}" height="${tileSize}" rx="${rx}" fill="${TILE_BG}"/>`;

  // 2a. @iconify-json/logos
  if (spec.startsWith('lg:')) {
    const iconName = spec.slice(3);
    const data = getIconData(logosJson, iconName);
    if (data) {
      const rendered = iconToSVG(data, { height: logoSize });
      const body = replaceIDs(rendered.body, `${slug}-`).replace(/(\d+\.\d)\d+/g, '$1');
      const vb = rendered.attributes.viewBox || `0 0 ${data.width || 256} ${data.height || 256}`;
      iconReport.push({ name: item.name, source: `logos:${iconName}`, fallback: false });
      return `${baseRect}<svg x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" viewBox="${vb}" preserveAspectRatio="xMidYMid meet">${body}</svg>`;
    }
  }

  // 2b. @iconify-json/devicon
  if (spec.startsWith('dv:')) {
    const iconName = spec.slice(3);
    const data = getIconData(deviconJson, iconName);
    if (data) {
      const rendered = iconToSVG(data, { height: logoSize });
      const body = replaceIDs(rendered.body, `${slug}-`).replace(/(\d+\.\d)\d+/g, '$1');
      const vb = rendered.attributes.viewBox || `0 0 ${data.width || 128} ${data.height || 128}`;
      iconReport.push({ name: item.name, source: `devicon:${iconName}`, fallback: false });
      return `${baseRect}<svg x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" viewBox="${vb}" preserveAspectRatio="xMidYMid meet">${body}</svg>`;
    }
  }

  // 2c. @iconify-json/simple-icons (brand colored)
  if (spec.startsWith('si:')) {
    const iconName = spec.slice(3);
    const data = getIconData(simpleIconsJson, iconName);
    if (data) {
      const fill = item.color || '#f1f5f9';
      const rendered = iconToSVG(data, { height: logoSize });
      const body = replaceIDs(rendered.body, `${slug}-`).replace(/currentColor/g, fill);
      const vb = rendered.attributes.viewBox || '0 0 24 24';
      iconReport.push({ name: item.name, source: `simple-icons:${iconName}`, fallback: false });
      return `${baseRect}<svg x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" viewBox="${vb}" fill="${fill}">${body}</svg>`;
    }
  }

  // 3. @iconify-json/lucide (concept glyphs)
  if (spec.startsWith('lu:')) {
    const iconName = spec.slice(3);
    const data = getIconData(lucideJson, iconName);
    if (data) {
      const stroke = item.color || LUCIDE_COLOR;
      const rendered = iconToSVG(data, { height: logoSize });
      const body = replaceIDs(rendered.body, `${slug}-`)
        .replace(/stroke="currentColor"/g, `stroke="${stroke}"`)
        .replace(/stroke-width="2"/g, 'stroke-width="1.6"');
      const vb = rendered.attributes.viewBox || '0 0 24 24';
      iconReport.push({ name: item.name, source: `lucide:${iconName}`, fallback: true });
      return `${baseRect}<svg x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" viewBox="${vb}" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
    }
  }

  // 4a. @lobehub/icons (portfolio match)
  if (spec.startsWith('lobe:')) {
    const lobeName = spec.slice(5);
    const mod = LobeIcons[lobeName];
    const Comp = mod?.Color || mod;
    if (Comp) {
      let markup = renderToStaticMarkup(React.createElement(Comp, { size: logoSize }));
      if (item.color) {
        markup = markup
          .replace(/fill=["']currentColor["']/g, `fill="${item.color}"`)
          .replace(/fill=["']#000(?:000)?["']/gi, `fill="${item.color}"`)
          .replace(/fill=["']#1[0-9a-f]{5}["']/gi, `fill="${item.color}"`);
      }
      const { viewBox, inner } = extractSvgParts(markup);
      const fillAttr = item.color ? ` fill="${item.color}"` : '';
      iconReport.push({ name: item.name, source: `portfolio:@lobehub/icons:${lobeName}`, fallback: false });
      return `${baseRect}<svg x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" viewBox="${viewBox}"${fillAttr}>${namespaceIds(inner, slug)}</svg>`;
    }
  }

  // 4b. Portfolio vendor SVGs
  if (spec.startsWith('vendor:')) {
    const file = spec.slice(7);
    const fullPath = path.join(VENDOR_DIR, file);
    const raw = fs.readFileSync(fullPath, 'utf8');
    let { viewBox, inner } = extractSvgParts(raw);
    if (item.lightenDark) inner = lightenDarkSvg(inner, item.color || '#e2e8f0');
    const fillAttr = item.lightenDark ? ` fill="${item.color || '#e2e8f0'}"` : '';
    iconReport.push({ name: item.name, source: `portfolio:vendor-svg:${file}`, fallback: false });
    return `${baseRect}<svg x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" viewBox="${viewBox}"${fillAttr} preserveAspectRatio="xMidYMid meet">${namespaceIds(inner, slug)}</svg>`;
  }

  // 4c. PySpark composite (Spark + Python corner badge)
  if (spec === 'composite:pyspark') {
    const spData = getIconData(logosJson, 'spark');
    const pyData = getIconData(logosJson, 'python');
    const spR = iconToSVG(spData, { height: logoSize });
    const pyR = iconToSVG(pyData, { height: Math.round(logoSize * 0.42) });
    const pySize = Math.round(logoSize * 0.42);
    iconReport.push({ name: item.name, source: 'composite:logos:spark+python', fallback: false });
    return [
      baseRect,
      `<svg x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" viewBox="${spR.attributes.viewBox}">${replaceIDs(spR.body, slug + '-sp')}</svg>`,
      `<rect x="${lx + logoSize - pySize - 1}" y="${ly + logoSize - pySize - 1}" width="${pySize + 2}" height="${pySize + 2}" rx="4" fill="${TILE_BG}"/>`,
      `<svg x="${lx + logoSize - pySize}" y="${ly + logoSize - pySize}" width="${pySize}" height="${pySize}" viewBox="${pyR.attributes.viewBox}">${replaceIDs(pyR.body, slug + '-py')}</svg>`,
    ].join('');
  }

  // Final fallback
  const fb = getIconData(lucideJson, 'code-2');
  const rendered = iconToSVG(fb, { height: logoSize });
  iconReport.push({ name: item.name, source: 'fallback:lucide:code-2', fallback: true });
  return `${baseRect}<svg x="${lx}" y="${ly}" width="${logoSize}" height="${logoSize}" viewBox="0 0 24 24" fill="none" stroke="${LUCIDE_COLOR}" stroke-width="1.6">${replaceIDs(rendered.body, slug + '-')}</svg>`;
}

function wrapLabel(text, maxChars = 12) {
  if (text.length <= maxChars) return [text];
  if (text.includes(' ')) {
    const parts = text.split(' ');
    if (parts.length === 2) return parts;
    const mid = Math.ceil(parts.length / 2);
    return [parts.slice(0, mid).join(' '), parts.slice(mid).join(' ')];
  }
  if (text === 'scikit-learn') return ['scikit-', 'learn'];
  return [text];
}

function splitLines(items) {
  if (items.length <= 8) return [items];
  const firstLen = Math.ceil(items.length / 2);
  return [items.slice(0, firstLen), items.slice(firstLen)];
}

function buildCategorySvg(category, themeName) {
  const th = THEMES[themeName];
  const width = 900;
  const count = category.items.length;
  // Dynamically size tiles & gap so every category fits cleanly on a single line
  const tileSize = count <= 9 ? 58 : count === 10 ? 54 : count === 11 ? 50 : 48;
  const gap = count <= 8 ? 22 : count <= 10 ? 18 : 15;
  const rx = Math.round(tileSize * 0.234);

  const cardPadTop = 12;
  const headerH = 34; // title + underline
  const floatHeadroom = 8;
  const labelH = 30; // up to 2 lines of 10.5-11px text
  const cardPadBot = 10;
  const cardH = cardPadTop + headerH + floatHeadroom + tileSize + labelH + cardPadBot;
  const height = cardH + 6; // 6px breathing room below card

  const catOffset = (hashSlug(category.slug) % 30) * 0.1;
  const lineId = `line-${category.slug}-${themeName}`;

  const cardMarkup = `  <rect x="1" y="1" width="${width - 2}" height="${cardH - 2}" rx="14" fill="${th.cardBg}" stroke="${th.cardBorder}" stroke-width="1.2"/>`;

  const headerMarkup = `  <defs>
    <linearGradient id="${lineId}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${th.lineGlow}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.lineGlow}" stop-opacity="0.95">
        <animate attributeName="offset" values="-0.2;1.2" dur="5s" begin="${catOffset.toFixed(2)}s" repeatCount="indefinite"/>
      </stop>
      <stop offset="100%" stop-color="${th.lineGlow}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <text x="450" y="29" text-anchor="middle" font-family="${SANS}" font-size="18" font-weight="700" fill="${th.title}">${esc(category.title)}</text>
  <line x1="380" y1="39" x2="520" y2="39" stroke="${th.lineBase}" stroke-width="1.4" stroke-linecap="round"/>
  <line x1="380" y1="39" x2="520" y2="39" stroke="url(#${lineId})" stroke-width="1.8" stroke-linecap="round"/>`;

  const rowW = count * tileSize + (count - 1) * gap;
  const startX = Math.round((width - rowW) / 2);
  const tileY = cardPadTop + headerH + floatHeadroom;
  const fontSize = count >= 11 ? 10.5 : 11;

  const tilesMarkup = category.items
    .map((item, idx) => {
      const x = startX + idx * (tileSize + gap);
      const begin = (catOffset + idx * 0.12).toFixed(2);
      const accent = item.accent || '#58a6ff';
      const tileInner = renderTileInner(item, tileSize, x, tileY, `${category.slug}-${themeName}`);
      const labelLines = wrapLabel(item.name, count >= 11 ? 11 : 12);
      const labelY = tileY + tileSize + 14;
      const labelSvg =
        labelLines.length === 1
          ? `<text x="${x + tileSize / 2}" y="${labelY}" text-anchor="middle" font-family="${SANS}" font-size="${fontSize}" font-weight="600" fill="${th.label}" opacity="0.78">${esc(labelLines[0])}<animate attributeName="opacity" values="0.78;1;0.78;0.78" keyTimes="0;0.1;0.2;1" dur="6s" begin="${begin}s" repeatCount="indefinite"/></text>`
          : `<text x="${x + tileSize / 2}" y="${labelY - 1}" text-anchor="middle" font-family="${SANS}" font-size="${fontSize}" font-weight="600" fill="${th.label}" opacity="0.78">${esc(labelLines[0])}<animate attributeName="opacity" values="0.78;1;0.78;0.78" keyTimes="0;0.1;0.2;1" dur="6s" begin="${begin}s" repeatCount="indefinite"/></text>` +
            `<text x="${x + tileSize / 2}" y="${labelY + 11}" text-anchor="middle" font-family="${SANS}" font-size="${fontSize}" font-weight="600" fill="${th.label}" opacity="0.78">${esc(labelLines[1])}<animate attributeName="opacity" values="0.78;1;0.78;0.78" keyTimes="0;0.1;0.2;1" dur="6s" begin="${begin}s" repeatCount="indefinite"/></text>`;

      return `  <g>
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0;0 0" keyTimes="0;0.1;0.2;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0 0 1 1" dur="6s" begin="${begin}s" repeatCount="indefinite"/>
      ${tileInner}
      <rect x="${x + 0.75}" y="${tileY + 0.75}" width="${tileSize - 1.5}" height="${tileSize - 1.5}" rx="${rx - 0.5}" fill="none" stroke="${accent}" stroke-width="1.5" stroke-opacity="0">
        <animate attributeName="stroke-opacity" values="0;0.55;0;0" keyTimes="0;0.1;0.2;1" dur="6s" begin="${begin}s" repeatCount="indefinite"/>
      </rect>
    </g>
    ${labelSvg}
  </g>`;
    })
    .join('\n');

  const desc = `${category.title}: ${category.items.map((i) => i.name).join(', ')}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
  <title>${esc(category.title)}</title>
  <desc>${esc(desc)}</desc>
  <style>
    @media (prefers-reduced-motion: reduce) {
      * { animation: none !important; }
    }
  </style>
${cardMarkup}
${headerMarkup}
${tilesMarkup}
</svg>\n`;
}

function buildHeroSvg(themeName, totalTechs) {
  const th = THEMES[themeName];
  const lineId = `hero-line-${themeName}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="106" viewBox="0 0 900 106" role="img">
  <title>Skills &amp; Tools</title>
  <desc>14 categories, ${totalTechs} technologies, always learning</desc>
  <style>
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <linearGradient id="${lineId}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${th.lineGlow}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${th.lineGlow}" stop-opacity="0.95">
        <animate attributeName="offset" values="-0.2;1.2" dur="5s" repeatCount="indefinite"/>
      </stop>
      <stop offset="100%" stop-color="${th.lineGlow}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <text x="450" y="34" text-anchor="middle" font-family="${SANS}" font-size="30" font-weight="700" fill="${th.title}">Skills &amp; Tools</text>
  <text x="450" y="58" text-anchor="middle" font-family="${SANS}" font-size="13" font-weight="500" fill="${th.label}">14 categories · ${totalTechs} technologies · always learning</text>
  <line x1="330" y1="74" x2="570" y2="74" stroke="${th.lineBase}" stroke-width="1.5" stroke-linecap="round"/>
  <line x1="330" y1="74" x2="570" y2="74" stroke="url(#${lineId})" stroke-width="2" stroke-linecap="round"/>
  <circle cx="434" cy="92" r="2.8" fill="${th.lineGlow}" opacity="0.3">
    <animate attributeName="opacity" values="0.3;1;0.3" dur="2.4s" begin="0s" repeatCount="indefinite"/>
  </circle>
  <circle cx="450" cy="92" r="2.8" fill="${th.lineGlow}" opacity="0.3">
    <animate attributeName="opacity" values="0.3;1;0.3" dur="2.4s" begin="0.4s" repeatCount="indefinite"/>
  </circle>
  <circle cx="466" cy="92" r="2.8" fill="${th.lineGlow}" opacity="0.3">
    <animate attributeName="opacity" values="0.3;1;0.3" dur="2.4s" begin="0.8s" repeatCount="indefinite"/>
  </circle>
</svg>\n`;
}

function buildMarqueeSvg(themeName) {
  const th = THEMES[themeName];
  const row1Items = [
    { name: 'Python', icon: 'sk:python-dark' },
    { name: 'PyTorch', icon: 'sk:pytorch-dark' },
    { name: 'TensorFlow', icon: 'si:tensorflow', color: '#FF6F00' },
    { name: 'scikit-learn', icon: 'si:scikitlearn', color: '#F7931E' },
    { name: 'XGBoost', icon: 'vendor:xgboost.svg' },
    { name: 'Hugging Face', icon: 'si:huggingface', color: '#FFD21E' },
    { name: 'OpenCV', icon: 'si:opencv', color: '#5C3EE8' },
    { name: 'YOLO', icon: 'si:yolo', color: '#4C6FFF' },
    { name: 'LangChain', icon: 'si:langchain', color: '#7FC8FF' },
    { name: 'LangGraph', icon: 'si:langgraph', color: '#3DDC97' },
    { name: 'MCP', icon: 'si:modelcontextprotocol', color: '#F4F4F5' },
    { name: 'Claude', icon: 'si:claude', color: '#D97757' },
  ];
  const row2Items = [
    { name: 'OpenAI', icon: 'lobe:OpenAI', color: '#F8FAFC' },
    { name: 'Gemini', icon: 'si:googlegemini', color: '#8E75B2' },
    { name: 'FastAPI', icon: 'sk:fastapi' },
    { name: 'React', icon: 'sk:react-dark' },
    { name: 'Docker', icon: 'sk:docker' },
    { name: 'Kubernetes', icon: 'sk:kubernetes' },
    { name: 'AWS', icon: 'sk:aws-dark' },
    { name: 'PostgreSQL', icon: 'sk:postgresql-dark' },
    { name: 'Qdrant', icon: 'si:qdrant', color: '#DC244C' },
    { name: 'ChromaDB', icon: 'vendor:chroma.svg' },
    { name: 'Git', icon: 'sk:git' },
    { name: 'Linux', icon: 'sk:linux-dark' },
  ];

  const tileSize = 44;
  const gap = 36;
  const pitch = tileSize + gap;
  const trackW = row1Items.length * pitch; // 12 * 80 = 960

  const defs = [];
  const makeSym = (item, idx, rowNum) => {
    const id = `mq-${themeName}-r${rowNum}-${idx}`;
    const inner = renderTileInner(item, tileSize, 0, 0, `mq-${themeName}-r${rowNum}`)
      .replace(/(\d+\.\d)\d+/g, '$1')
      .replace(/>\s+</g, '><');
    defs.push(`    <g id="${id}">${inner}</g>`);
    return id;
  };

  const r1Ids = row1Items.map((it, i) => makeSym(it, i, 1));
  const r2Ids = row2Items.map((it, i) => makeSym(it, i, 2));

  const useRow = (ids) =>
    [0, 1]
      .map((copy) =>
        ids
          .map((id, i) => `<use href="#${id}" x="${copy * trackW + i * pitch}" y="0"/>`)
          .join('')
      )
      .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="130" viewBox="0 0 900 130" role="img">
  <title>Core Technology Marquee</title>
  <desc>${esc([...row1Items, ...row2Items].map((i) => i.name).join(', '))}</desc>
  <style>
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
${defs.join('\n')}
    <linearGradient id="fade-l-${themeName}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.pageBg}" stop-opacity="1"/>
      <stop offset="100%" stop-color="${th.pageBg}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="fade-r-${themeName}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${th.pageBg}" stop-opacity="0"/>
      <stop offset="100%" stop-color="${th.pageBg}" stop-opacity="1"/>
    </linearGradient>
  </defs>
  <g transform="translate(0, 12)">
    <g>
      <animateTransform attributeName="transform" type="translate" from="0 0" to="-${trackW} 0" dur="40s" repeatCount="indefinite"/>
      ${useRow(r1Ids)}
    </g>
  </g>
  <g transform="translate(0, 74)">
    <g>
      <animateTransform attributeName="transform" type="translate" from="-${trackW} 0" to="0 0" dur="40s" repeatCount="indefinite"/>
      ${useRow(r2Ids)}
    </g>
  </g>
  <rect x="0" y="0" width="90" height="130" fill="url(#fade-l-${themeName})"/>
  <rect x="810" y="0" width="90" height="130" fill="url(#fade-r-${themeName})"/>
</svg>\n`;
}

// CLI execution
const onlyArg = process.argv.find((a) => a.startsWith('--only='));
const onlySlug = onlyArg ? onlyArg.split('=')[1] : null;

const totalMainTechs = SKILLS.categories
  .filter((c) => c.slug !== 'also-familiar' && c.slug !== 'soft-skills')
  .reduce((s, c) => s + c.items.length, 0);
const totalAllTechs = SKILLS.categories.reduce((s, c) => s + c.items.length, 0);

const generated = [];

if (!onlySlug) {
  for (const theme of ['dark', 'light']) {
    const heroPath = path.join(OUT_DIR, `skills-hero-${theme}.svg`);
    fs.writeFileSync(heroPath, buildHeroSvg(theme, totalMainTechs), 'utf8');
    generated.push({ file: `skills-hero-${theme}.svg`, bytes: fs.statSync(heroPath).size });

    const mqPath = path.join(OUT_DIR, `skills-marquee-${theme}.svg`);
    fs.writeFileSync(mqPath, buildMarqueeSvg(theme), 'utf8');
    generated.push({ file: `skills-marquee-${theme}.svg`, bytes: fs.statSync(mqPath).size });
  }
}

for (const cat of SKILLS.categories) {
  if (onlySlug && cat.slug !== onlySlug) continue;
  for (const theme of ['dark', 'light']) {
    const outName = `${cat.slug}-${theme}.svg`;
    const outPath = path.join(OUT_DIR, outName);
    fs.writeFileSync(outPath, buildCategorySvg(cat, theme), 'utf8');
    generated.push({ file: outName, bytes: fs.statSync(outPath).size });
  }
}

// Deduplicate iconReport
const uniqueReport = [];
const seen = new Set();
for (const entry of iconReport) {
  if (!seen.has(entry.name)) {
    seen.add(entry.name);
    uniqueReport.push(entry);
  }
}
fs.writeFileSync(REPORT_OUT, JSON.stringify({ totalMainTechs, totalAllTechs, uniqueRendered: uniqueReport.length, items: uniqueReport }, null, 2));

console.log(`Generated ${generated.length} SVG files:`);
for (const g of generated) {
  console.log(`  ${g.file.padEnd(32)} ${g.bytes} bytes`);
}
