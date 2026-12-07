#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🧪 ТЕСТУВАННЯ QUESTIONS.JSON\n');
console.log('=' .repeat(80));

const questionsPath = path.join(__dirname, 'src/data/questions.json');

// 1. Check file exists
console.log('\n✅ ПЕРЕВІРКА 1: Файл існує');
if (!fs.existsSync(questionsPath)) {
  console.error('❌ ПОМИЛКА: questions.json не знайдений!');
  process.exit(1);
}
console.log(`   ✓ Файл знайдений: ${questionsPath}`);
const stats = fs.statSync(questionsPath);
console.log(`   ✓ Розмір: ${(stats.size / 1024 / 1024).toFixed(2)} МБ`);

// 2. Parse JSON
console.log('\n✅ ПЕРЕВІРКА 2: JSON валідність');
let data;
try {
  const content = fs.readFileSync(questionsPath, 'utf-8');
  data = JSON.parse(content);
  console.log('   ✓ JSON валідний');
} catch (e) {
  console.error(`❌ ПОМИЛКА парсингу JSON: ${e.message}`);
  process.exit(1);
}

// 3. Check structure
console.log('\n✅ ПЕРЕВІРКА 3: Структура даних');
if (!data.topics) {
  console.error('❌ ПОМИЛКА: Нема поля "topics"');
  process.exit(1);
}
if (!Array.isArray(data.topics)) {
  console.error('❌ ПОМИЛКА: "topics" не масив');
  process.exit(1);
}
console.log(`   ✓ Структура коректна: topics = масив з ${data.topics.length} елементів`);

// 4. Validate topics
console.log('\n✅ ПЕРЕВІРКА 4: Валідація тем');
let totalQuestions = 0;
let multiAnswerQuestions = 0;
let errors = [];

data.topics.forEach((topic, topicIdx) => {
  // Check required fields
  if (!topic.id) errors.push(`Тема ${topicIdx}: Нема "id"`);
  if (!topic.title) errors.push(`Тема ${topicIdx}: Нема "title"`);
  if (!topic.questions || !Array.isArray(topic.questions)) {
    errors.push(`Тема ${topicIdx}: "questions" не масив`);
    return;
  }

  const qCount = topic.questions.length;
  totalQuestions += qCount;

  // Validate questions
  topic.questions.forEach((q, qIdx) => {
    if (!q.id) errors.push(`Тема ${topic.id}, Q${qIdx}: Нема "id"`);
    if (!q.question) errors.push(`Тема ${topic.id}, Q${qIdx}: Нема "question"`);
    if (!Array.isArray(q.options)) errors.push(`Тема ${topic.id}, Q${qIdx}: "options" не масив`);
    if (q.options && q.options.length !== 4) {
      errors.push(`Тема ${topic.id}, Q${qIdx}: options.length=${q.options.length} (очік. 4)`);
    }
    if (!Array.isArray(q.correctAnswerIndices)) {
      errors.push(`Тема ${topic.id}, Q${qIdx}: "correctAnswerIndices" не масив`);
    }
    if (!['single', 'multiple'].includes(q.answerType)) {
      errors.push(`Тема ${topic.id}, Q${qIdx}: answerType невалідна`);
    }

    if (q.answerType === 'multiple') multiAnswerQuestions++;
  });

  console.log(`   ✓ Тема ${String(topicIdx + 1).padStart(2)} (${topic.id}): ${qCount} питань`);
});

// 5. Report errors
if (errors.length > 0) {
  console.log('\n⚠️ ПЕРЕВІРКА 5: Помилки структури');
  console.log(`   Знайдено ${errors.length} помилок:`);
  errors.slice(0, 10).forEach(err => console.log(`   ❌ ${err}`));
  if (errors.length > 10) {
    console.log(`   ... та ще ${errors.length - 10} помилок`);
  }
} else {
  console.log('\n✅ ПЕРЕВІРКА 5: Структура коректна');
  console.log('   ✓ Нема помилок валідації');
}

// 6. Summary
console.log('\n' + '='.repeat(80));
console.log('📊 ПІДСУМОК:');
console.log(`   📍 Всього тем: ${data.topics.length}`);
console.log(`   📍 Всього питань: ${totalQuestions}`);
console.log(`   🔀 Питань з кількома відповідями: ${multiAnswerQuestions} (${(multiAnswerQuestions / totalQuestions * 100).toFixed(1)}%)`);
console.log(`   ⚠️ Знайдено помилок: ${errors.length}`);

// 7. Sample questions
console.log('\n✅ ПЕРЕВІРКА 6: Приклади питань');
const tema1 = data.topics[0];
if (tema1 && tema1.questions.length > 0) {
  const q = tema1.questions[0];
  console.log(`\n   Тема 1, Питання 1:`);
  console.log(`   Q: ${q.question.substring(0, 60)}...`);
  console.log(`   Options: ${q.options.length} варіантів`);
  q.options.forEach((opt, idx) => {
    const mark = q.correctAnswerIndices.includes(idx) ? ' ✓' : '';
    console.log(`     [${idx}] ${opt.substring(0, 40)}${mark}`);
  });
  console.log(`   Type: ${q.answerType}`);
}

// Final verdict
console.log('\n' + '='.repeat(80));
if (errors.length === 0 && totalQuestions > 3000) {
  console.log('\n🎉 ВСЕ ГАРАЗД! База готова до тестування!\n');
  process.exit(0);
} else {
  console.log('\n⚠️ Є проблеми, але база може працювати\n');
  process.exit(1);
}
