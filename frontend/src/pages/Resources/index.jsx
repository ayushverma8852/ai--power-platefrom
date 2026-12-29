import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  ExternalLink,
  Search,
  Play,
  RotateCcw,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import FormInput from '../../components/common/FormInput';

const CATEGORIES = [
  'All',
  'Java',
  'Python',
  'JavaScript',
  'React',
  'SQL',
  'DSA & System Design',
  'Behavioral / HR',
];

const RESOURCES_CATALOG = [
  {
    id: 'java-learn',
    category: 'Java',
    practiceTech: 'Java',
    title: 'Dev.java — Official Java Language & Platform Guides',
    source: 'Oracle / Dev.java',
    level: 'Beginner to Intermediate',
    description:
      'Official tutorials covering OOP principles, records, generics, lambdas, and modern Java platform features.',
    url: 'https://dev.java/learn/',
  },
  {
    id: 'java-collections',
    category: 'Java',
    practiceTech: 'Java',
    title: 'Java Collections Framework Tutorial',
    source: 'Oracle Java Docs',
    level: 'Intermediate',
    description:
      'Detailed documentation on List, Set, Map implementations, HashMap internals, and concurrency utilities.',
    url: 'https://docs.oracle.com/javase/tutorial/collections/',
  },
  {
    id: 'spring-guides',
    category: 'Java',
    practiceTech: 'Java',
    title: 'Spring Boot Official Getting Started Guides',
    source: 'Spring.io',
    level: 'Intermediate',
    description:
      'Practical guides for building REST APIs, Spring Security, and JPA persistence layers.',
    url: 'https://spring.io/guides',
  },
  {
    id: 'python-tutorial',
    category: 'Python',
    practiceTech: 'Python',
    title: 'Official Python 3 Documentation & Tutorial',
    source: 'Python.org',
    level: 'Beginner to Intermediate',
    description:
      'Core language reference covering data structures, comprehensions, decorators, and generators.',
    url: 'https://docs.python.org/3/tutorial/',
  },
  {
    id: 'python-asyncio',
    category: 'Python',
    practiceTech: 'Python',
    title: 'Python Asyncio & Concurrency Documentation',
    source: 'Python.org',
    level: 'Advanced',
    description:
      'Reference on coroutines, event loops, tasks, and synchronization primitives in Python.',
    url: 'https://docs.python.org/3/library/asyncio.html',
  },
  {
    id: 'js-mdn-guide',
    category: 'JavaScript',
    practiceTech: 'JavaScript',
    title: 'MDN JavaScript Guide',
    source: 'MDN Web Docs',
    level: 'Beginner to Intermediate',
    description:
      'Authoritative reference on closures, prototypes, promises, async/await, and ES modules.',
    url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
  },
  {
    id: 'js-event-loop',
    category: 'JavaScript',
    practiceTech: 'JavaScript',
    title: 'JavaScript Concurrency Model & Event Loop',
    source: 'MDN Web Docs',
    level: 'Intermediate',
    description:
      'Clear explanation of the call stack, microtask queue, macrotasks, and non-blocking execution.',
    url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop',
  },
  {
    id: 'react-learn',
    category: 'React',
    practiceTech: 'React',
    title: 'React Official Learning Documentation',
    source: 'react.dev',
    level: 'Beginner to Intermediate',
    description:
      'Modern component patterns, state management, rendering lifecycle, and effect synchronization.',
    url: 'https://react.dev/learn',
  },
  {
    id: 'react-hooks',
    category: 'React',
    practiceTech: 'React',
    title: 'Built-in React Hooks API Reference',
    source: 'react.dev',
    level: 'Intermediate',
    description:
      'Reference for useState, useEffect, useMemo, useCallback, useRef, and custom hook patterns.',
    url: 'https://react.dev/reference/react/hooks',
  },
  {
    id: 'sql-postgres',
    category: 'SQL',
    practiceTech: 'SQL',
    title: 'PostgreSQL SQL Language Tutorial',
    source: 'PostgreSQL Docs',
    level: 'Beginner to Intermediate',
    description:
      'Foundational guide to relational schemas, joins, aggregations, views, and transactions.',
    url: 'https://www.postgresql.org/docs/current/tutorial.html',
  },
  {
    id: 'sql-mysql-indexes',
    category: 'SQL',
    practiceTech: 'SQL',
    title: 'MySQL Optimization & Indexing Guide',
    source: 'MySQL 8.0 Reference Manual',
    level: 'Advanced',
    description:
      'Official guide to B-Tree indexes, composite index ordering, EXPLAIN plans, and query tuning.',
    url: 'https://dev.mysql.com/doc/refman/8.0/en/optimization-indexes.html',
  },
  {
    id: 'dsa-neetcode',
    category: 'DSA & System Design',
    practiceTech: 'Java',
    title: 'NeetCode Curated Algorithm Roadmap',
    source: 'NeetCode.io',
    level: 'Intermediate to Advanced',
    description:
      'Structured problem sets across arrays, trees, graphs, sliding window, and dynamic programming.',
    url: 'https://neetcode.io/practice',
  },
  {
    id: 'tech-interview-handbook',
    category: 'DSA & System Design',
    practiceTech: 'Java',
    title: 'Tech Interview Handbook',
    source: 'Tech Interview Handbook',
    level: 'All Levels',
    description:
      'Open-source guide covering coding interview cheatsheets, complexity analysis, and resume tips.',
    url: 'https://www.techinterviewhandbook.org/',
  },
  {
    id: 'behavioral-star',
    category: 'Behavioral / HR',
    practiceTech: 'Java',
    title: 'Behavioral Interview Preparation & STAR Guide',
    source: 'Tech Interview Handbook',
    level: 'All Levels',
    description:
      'Structured guidance on framing conflict resolution, ownership, and project trade-offs using STAR.',
    url: 'https://www.techinterviewhandbook.org/behavioral-interview/',
  },
];

export default function Resources() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = CATEGORIES.includes(searchParams.get('category'))
    ? searchParams.get('category')
    : 'All';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && CATEGORIES.includes(paramCat)) {
      setSelectedCategory(paramCat);
    }
  }, [searchParams]);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category: cat });
    }
  };

  const filteredResources = RESOURCES_CATALOG.filter((item) => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.source.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Study Resources"
        description="Verified official documentation and interview preparation references organized by technology."
        actions={
          <Link to="/start-interview">
            <Button variant="primary" size="sm" icon={Play}>
              Start Practice Interview
            </Button>
          </Link>
        }
      />

      {/* Category Tabs & Search */}
      <Card bodyClassName="p-4 space-y-3.5">
        <FormInput
          type="text"
          icon={Search}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search documentation, topics, or sources..."
          aria-label="Search study resources"
        />

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryChange(category)}
                className={`px-3.5 py-1.5 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#202A44] text-[#EFE3CE] shadow-sm'
                    : 'bg-[#EFE3CE]/60 text-[#202A44] hover:bg-[#EFE3CE]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Resources Grid or Empty State */}
      {filteredResources.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No matching resources found"
          description="Try clearing your search query or selecting another technology category."
          action={
            <Button
              variant="secondary"
              size="sm"
              icon={RotateCcw}
              onClick={() => {
                setSearchQuery('');
                handleCategoryChange('All');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredResources.map((resource) => (
            <div
              key={resource.id}
              className="bg-white/95 rounded-3xl border border-[#202A44]/[0.07] shadow-[0_10px_28px_-16px_rgba(32,42,68,0.14)] p-5 flex flex-col justify-between gap-4 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#202A44]/25 hover:shadow-[0_18px_38px_-16px_rgba(32,42,68,0.24)]"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="brand" size="sm">
                    {resource.category}
                  </Badge>
                  <span className="text-[11px] font-medium text-slate-500">
                    {resource.level}
                  </span>
                </div>

                <h2 className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                  {resource.title}
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {resource.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-[11px] font-medium text-slate-500">
                  Source: {resource.source}
                </span>
                <div className="flex items-center gap-3 shrink-0">
                  <Link
                    to={`/start-interview?tech=${encodeURIComponent(resource.practiceTech)}`}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 hover:underline"
                  >
                    Practice
                  </Link>
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#202A44] hover:underline"
                  >
                    <span>Open Guide</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
