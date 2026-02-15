'use client';

import { useMemo } from 'react';
import { GiveawayEntry } from './entry-form';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Search, Inbox } from 'lucide-react';

interface EntriesTableProps {
  entries: GiveawayEntry[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function EntriesTable({
  entries,
  searchQuery,
  onSearchChange,
}: EntriesTableProps) {
  const filteredEntries = useMemo(() => {
    if (!searchQuery.trim()) return entries;

    const query = searchQuery.toLowerCase();
    return entries.filter(
      (entry) =>
        entry.name.toLowerCase().includes(query) ||
        entry.email.toLowerCase().includes(query) ||
        entry.phone.includes(query)
    );
  }, [entries, searchQuery]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">All Entries</h2>
        <span className="text-sm text-gray-500">
          <span className="font-semibold text-green-700">{entries.length}</span> total
        </span>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Search by name, email, or phone..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9 h-10 rounded-lg border-gray-300 bg-white text-gray-900 placeholder:text-gray-400 focus-visible:ring-green-600"
        />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-gray-100 bg-gray-50 hover:bg-gray-50">
                <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</TableHead>
                <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</TableHead>
                <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Phone</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntries.length > 0 ? (
                filteredEntries.map((entry) => (
                  <TableRow key={entry.id} className="border-gray-100 hover:bg-gray-50/50">
                    <TableCell className="font-medium text-gray-900">{entry.name}</TableCell>
                    <TableCell className="text-gray-600">{entry.email}</TableCell>
                    <TableCell className="text-gray-600 font-mono text-sm">{entry.phone}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={3} className="py-10 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Inbox className="h-6 w-6 text-gray-300" />
                      <p className="text-gray-400 text-sm">
                        {entries.length === 0 ? 'No entries yet' : 'No entries match your search'}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {filteredEntries.length > 0 && searchQuery && (
        <p className="text-xs text-gray-400">
          Showing {filteredEntries.length} of {entries.length} entries
        </p>
      )}
    </div>
  );
}
