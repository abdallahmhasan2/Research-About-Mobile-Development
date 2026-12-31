import { COUNTRIES, LANGUAGES } from '../data/marketData';

function dartString(value: string): string {
  const escaped = value
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\$/g, '\\$')
    .replace(/\n/g, '\\n');
  return `'${escaped}'`;
}

export function generatePubspecYaml(): string {
  return `name: devatlas
description: Compare app programming languages, salaries, and job market demand across 10 countries.
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.3.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^4.0.0

flutter:
  uses-material-design: true
`;
}

export function generateFlutterMainDart(): string {
  const countriesDart = COUNTRIES.map(
    (c) => `  CountryProfile(
    id: ${dartString(c.id)},
    name: ${dartString(c.name)},
    code: ${dartString(c.code)},
    region: ${dartString(c.region)},
    currency: ${dartString(c.currency)},
    techHubs: ${dartString(c.techHubs)},
    topOverallPickId: ${dartString(c.topOverallPickId)},
    topMobilePickId: ${dartString(c.topMobilePickId)},
    verdictTitle: ${dartString(c.verdictTitle)},
    verdictBody: ${dartString(c.verdictBody)},
  ),`
  ).join('\n');

  const languagesDart = LANGUAGES.map((l) => {
    const mapEntries = Object.entries(l.byCountry)
      .map(
        ([cid, m]) =>
          `      ${dartString(cid)}: CountryMetric(demand: ${m.demandIndex}, salaryDisplay: ${dartString(m.salaryLocalDisplay)}),`
      )
      .join('\n');

    return `  LanguageRecord(
    id: ${dartString(l.id)},
    name: ${dartString(l.name)},
    shortName: ${dartString(l.shortName)},
    primaryUse: ${dartString(l.primaryUse)},
    frameworks: [${l.frameworks.map(dartString).join(', ')}],
    learningDifficulty: ${dartString(l.learningDifficulty)},
    globalDemand: ${l.globalDemandIndex},
    globalSalaryUsd: ${dartString(`$${Math.round(l.globalSalaryUsdMin / 1000)}k – $${Math.round(l.globalSalaryUsdMax / 1000)}k`)},
    bestFor: ${dartString(l.bestFor)},
    summary: ${dartString(l.summary)},
    strengths: [${l.strengths.map(dartString).join(', ')}],
    tradeoffs: [${l.tradeoffs.map(dartString).join(', ')}],
    byCountry: {
${mapEntries}
    },
  ),`;
  }).join('\n');

  return `import 'package:flutter/material.dart';

void main() {
  runApp(const DevAtlasApp());
}

class DevAtlasApp extends StatelessWidget {
  const DevAtlasApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'DevAtlas',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF1D4ED8),
          brightness: Brightness.light,
        ),
        scaffoldBackgroundColor: const Color(0xFFF8FAFC),
      ),
      home: const HomeShell(),
    );
  }
}

class CountryMetric {
  final int demand;
  final String salaryDisplay;
  const CountryMetric({required this.demand, required this.salaryDisplay});
}

class CountryProfile {
  final String id;
  final String name;
  final String code;
  final String region;
  final String currency;
  final String techHubs;
  final String topOverallPickId;
  final String topMobilePickId;
  final String verdictTitle;
  final String verdictBody;

  const CountryProfile({
    required this.id,
    required this.name,
    required this.code,
    required this.region,
    required this.currency,
    required this.techHubs,
    required this.topOverallPickId,
    required this.topMobilePickId,
    required this.verdictTitle,
    required this.verdictBody,
  });
}

class LanguageRecord {
  final String id;
  final String name;
  final String shortName;
  final String primaryUse;
  final List<String> frameworks;
  final String learningDifficulty;
  final int globalDemand;
  final String globalSalaryUsd;
  final String bestFor;
  final String summary;
  final List<String> strengths;
  final List<String> tradeoffs;
  final Map<String, CountryMetric> byCountry;

  const LanguageRecord({
    required this.id,
    required this.name,
    required this.shortName,
    required this.primaryUse,
    required this.frameworks,
    required this.learningDifficulty,
    required this.globalDemand,
    required this.globalSalaryUsd,
    required this.bestFor,
    required this.summary,
    required this.strengths,
    required this.tradeoffs,
    required this.byCountry,
  });
}

String demandLabel(int index) {
  if (index >= 82) return 'Very High';
  if (index >= 64) return 'High';
  if (index >= 45) return 'Moderate';
  return 'Niche';
}

const List<CountryProfile> kCountries = [
${countriesDart}
];

const List<LanguageRecord> kLanguages = [
${languagesDart}
];

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _tabIndex = 0;
  String _selectedCountryId = 'global';
  String _explorerCountryId = 'us';
  final List<String> _compareIds = ['swift', 'kotlin', 'dart'];

  void _openDetails(LanguageRecord lang) {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (context) => DraggableScrollableSheet(
        expand: false,
        initialChildSize: 0.78,
        minChildSize: 0.45,
        maxChildSize: 0.94,
        builder: (context, controller) {
          final sortedCountries = [...kCountries]..sort(
              (a, b) => lang.byCountry[b.id]!.demand
                  .compareTo(lang.byCountry[a.id]!.demand),
            );
          return ListView(
            controller: controller,
            padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
            children: [
              Text(lang.name, style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.bold)),
              const SizedBox(height: 6),
              Text(lang.primaryUse, style: Theme.of(context).textTheme.bodySmall?.copyWith(color: Colors.blueGrey)),
              const SizedBox(height: 16),
              Text(lang.summary, style: Theme.of(context).textTheme.bodyMedium),
              const SizedBox(height: 16),
              Text('Frameworks: \${lang.frameworks.join(', ')}', style: const TextStyle(fontWeight: FontWeight.w600)),
              const SizedBox(height: 16),
              const Text('Strengths', style: TextStyle(fontWeight: FontWeight.bold)),
              const SizedBox(height: 6),
              ...lang.strengths.map((s) => Padding(
                    padding: const EdgeInsets.only(bottom: 4),
                    child: Text('+ \$s'),
                  )),
              const SizedBox(height: 12),
              const Text('Trade-offs', style: TextStyle(fontWeight: FontWeight.bold)),
              const SizedBox(height: 6),
              ...lang.tradeoffs.map((t) => Padding(
                    padding: const EdgeInsets.only(bottom: 4),
                    child: Text('− \$t'),
                  )),
              const SizedBox(height: 18),
              const Text('Demand & Salary by Country', style: TextStyle(fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              ...sortedCountries.map((c) {
                final m = lang.byCountry[c.id]!;
                return ListTile(
                  dense: true,
                  contentPadding: EdgeInsets.zero,
                  title: Text('\${c.name} (\${c.code})'),
                  subtitle: Text('\${m.demand}/100 · \${demandLabel(m.demand)}'),
                  trailing: Text(m.salaryDisplay, style: const TextStyle(fontWeight: FontWeight.w600)),
                );
              }),
            ],
          );
        },
      ),
    );
  }

  void _toggleCompare(String id) {
    setState(() {
      if (_compareIds.contains(id)) {
        _compareIds.remove(id);
      } else if (_compareIds.length < 3) {
        _compareIds.add(id);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final pages = [
      _OverviewPage(
        selectedCountryId: _selectedCountryId,
        onSelectCountry: (id) => setState(() => _selectedCountryId = id),
        onInspect: _openDetails,
      ),
      _LanguagesPage(
        compareIds: _compareIds,
        onToggleCompare: _toggleCompare,
        onInspect: _openDetails,
      ),
      _CountriesPage(
        selectedCountryId: _explorerCountryId,
        onSelectCountry: (id) => setState(() => _explorerCountryId = id),
        onInspect: _openDetails,
      ),
      _ComparePage(
        compareIds: _compareIds,
        selectedCountryId: _selectedCountryId,
        onInspect: _openDetails,
      ),
    ];

    return Scaffold(
      appBar: AppBar(
        title: const Text('DevAtlas', style: TextStyle(fontWeight: FontWeight.bold)),
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.transparent,
      ),
      body: SafeArea(child: pages[_tabIndex]),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        onDestinationSelected: (i) => setState(() => _tabIndex = i),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.bar_chart_outlined), selectedIcon: Icon(Icons.bar_chart), label: 'Overview'),
          NavigationDestination(icon: Icon(Icons.code_outlined), selectedIcon: Icon(Icons.code), label: 'Languages'),
          NavigationDestination(icon: Icon(Icons.public_outlined), selectedIcon: Icon(Icons.public), label: 'Countries'),
          NavigationDestination(icon: Icon(Icons.compare_arrows_outlined), selectedIcon: Icon(Icons.compare_arrows), label: 'Compare'),
        ],
      ),
    );
  }
}

class _OverviewPage extends StatelessWidget {
  final String selectedCountryId;
  final ValueChanged<String> onSelectCountry;
  final ValueChanged<LanguageRecord> onInspect;

  const _OverviewPage({
    required this.selectedCountryId,
    required this.onSelectCountry,
    required this.onInspect,
  });

  @override
  Widget build(BuildContext context) {
    final activeCountry = selectedCountryId == 'global'
        ? null
        : kCountries.firstWhere((c) => c.id == selectedCountryId);

    final ranked = [...kLanguages]..sort((a, b) {
        final va = activeCountry == null ? a.globalDemand : a.byCountry[activeCountry.id]!.demand;
        final vb = activeCountry == null ? b.globalDemand : b.byCountry[activeCountry.id]!.demand;
        return vb.compareTo(va);
      });

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text(
          'App Languages & Job Demand',
          style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 6),
        const Text('Filter by country to see hiring strength and mid-level salary ranges.'),
        const SizedBox(height: 14),
        DropdownButtonFormField<String>(
          value: selectedCountryId,
          decoration: const InputDecoration(
            labelText: 'Market',
            border: OutlineInputBorder(),
            filled: true,
            fillColor: Colors.white,
          ),
          items: [
            const DropdownMenuItem(value: 'global', child: Text('All Global (10 Markets)')),
            ...kCountries.map((c) => DropdownMenuItem(value: c.id, child: Text('\${c.name} (\${c.currency})'))),
          ],
          onChanged: (v) {
            if (v != null) onSelectCountry(v);
          },
        ),
        const SizedBox(height: 16),
        ...ranked.map((lang) {
          final demand = activeCountry == null ? lang.globalDemand : lang.byCountry[activeCountry.id]!.demand;
          final salary = activeCountry == null ? lang.globalSalaryUsd : lang.byCountry[activeCountry.id]!.salaryDisplay;
          return Card(
            elevation: 0,
            color: Colors.white,
            margin: const EdgeInsets.only(bottom: 10),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
              side: const BorderSide(color: Color(0xFFE2E8F0)),
            ),
            child: InkWell(
              borderRadius: BorderRadius.circular(16),
              onTap: () => onInspect(lang),
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(lang.name, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                        Text('\$demand/100 · \${demandLabel(demand)}',
                            style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Color(0xFF1D4ED8))),
                      ],
                    ),
                    const SizedBox(height: 8),
                    LinearProgressIndicator(
                      value: demand / 100,
                      minHeight: 8,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(lang.frameworks.take(3).join(' · '),
                              style: const TextStyle(fontSize: 12, color: Colors.blueGrey),
                              overflow: TextOverflow.ellipsis),
                        ),
                        Text(salary, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          );
        }),
      ],
    );
  }
}

class _LanguagesPage extends StatelessWidget {
  final List<String> compareIds;
  final ValueChanged<String> onToggleCompare;
  final ValueChanged<LanguageRecord> onInspect;

  const _LanguagesPage({
    required this.compareIds,
    required this.onToggleCompare,
    required this.onInspect,
  });

  @override
  Widget build(BuildContext context) {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: kLanguages.length,
      itemBuilder: (context, index) {
        final lang = kLanguages[index];
        final selected = compareIds.contains(lang.id);
        return Card(
          elevation: 0,
          color: Colors.white,
          margin: const EdgeInsets.only(bottom: 12),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
            side: const BorderSide(color: Color(0xFFE2E8F0)),
          ),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(lang.name, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
                const SizedBox(height: 4),
                Text(lang.summary, style: const TextStyle(fontSize: 13, color: Colors.black87)),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    TextButton(onPressed: () => onInspect(lang), child: const Text('Details')),
                    FilledButton.tonalIcon(
                      onPressed: () => onToggleCompare(lang.id),
                      icon: Icon(selected ? Icons.check : Icons.add, size: 18),
                      label: Text(selected ? 'Selected' : 'Compare'),
                    ),
                  ],
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}

class _CountriesPage extends StatelessWidget {
  final String selectedCountryId;
  final ValueChanged<String> onSelectCountry;
  final ValueChanged<LanguageRecord> onInspect;

  const _CountriesPage({
    required this.selectedCountryId,
    required this.onSelectCountry,
    required this.onInspect,
  });

  @override
  Widget build(BuildContext context) {
    final country = kCountries.firstWhere((c) => c.id == selectedCountryId);
    final ranked = [...kLanguages]..sort(
        (a, b) => b.byCountry[country.id]!.demand.compareTo(a.byCountry[country.id]!.demand),
      );

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: kCountries.map((c) {
              final active = c.id == country.id;
              return Padding(
                padding: const EdgeInsets.only(right: 8),
                child: ChoiceChip(
                  label: Text('\${c.code} \${c.name}'),
                  selected: active,
                  onSelected: (_) => onSelectCountry(c.id),
                ),
              );
            }).toList(),
          ),
        ),
        const SizedBox(height: 16),
        Card(
          elevation: 0,
          color: Colors.white,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
            side: const BorderSide(color: Color(0xFFE2E8F0)),
          ),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('\${country.name} — \${country.verdictTitle}',
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                const SizedBox(height: 8),
                Text(country.verdictBody, style: const TextStyle(fontSize: 13)),
                const SizedBox(height: 8),
                Text('Hubs: \${country.techHubs}', style: const TextStyle(fontSize: 12, color: Colors.blueGrey)),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        ...ranked.map((lang) {
          final m = lang.byCountry[country.id]!;
          return ListTile(
            onTap: () => onInspect(lang),
            title: Text(lang.name, style: const TextStyle(fontWeight: FontWeight.w600)),
            subtitle: Text('\${m.demand}/100 · \${demandLabel(m.demand)}'),
            trailing: Text(m.salaryDisplay, style: const TextStyle(fontWeight: FontWeight.w600)),
          );
        }),
      ],
    );
  }
}

class _ComparePage extends StatelessWidget {
  final List<String> compareIds;
  final String selectedCountryId;
  final ValueChanged<LanguageRecord> onInspect;

  const _ComparePage({
    required this.compareIds,
    required this.selectedCountryId,
    required this.onInspect,
  });

  @override
  Widget build(BuildContext context) {
    final activeCountry = selectedCountryId == 'global'
        ? null
        : kCountries.firstWhere((c) => c.id == selectedCountryId);
    final selected = compareIds
        .map((id) => kLanguages.firstWhere((l) => l.id == id))
        .toList();

    if (selected.isEmpty) {
      return const Center(
        child: Padding(
          padding: EdgeInsets.all(24),
          child: Text('Select up to 3 languages from the Languages tab to compare.'),
        ),
      );
    }

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text(
          activeCountry == null
              ? 'Side-by-Side (Global Average)'
              : 'Side-by-Side (\${activeCountry.name})',
          style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 12),
        ...selected.map((lang) {
          final demand = activeCountry == null ? lang.globalDemand : lang.byCountry[activeCountry.id]!.demand;
          final salary = activeCountry == null ? lang.globalSalaryUsd : lang.byCountry[activeCountry.id]!.salaryDisplay;
          return Card(
            elevation: 0,
            color: Colors.white,
            margin: const EdgeInsets.only(bottom: 12),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
              side: const BorderSide(color: Color(0xFFE2E8F0)),
            ),
            child: ListTile(
              onTap: () => onInspect(lang),
              title: Text(lang.name, style: const TextStyle(fontWeight: FontWeight.bold)),
              subtitle: Text('\${lang.learningDifficulty} · \${lang.bestFor}'),
              trailing: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Text('\$demand/100', style: const TextStyle(fontWeight: FontWeight.bold, color: Color(0xFF1D4ED8))),
                  Text(salary, style: const TextStyle(fontSize: 11)),
                ],
              ),
            ),
          );
        }),
      ],
    );
  }
}
`;
}
