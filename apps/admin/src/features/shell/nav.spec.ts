import { activeNav, badgeText, tabTitle } from './nav';

describe('AdminSidebar nav (C-42)', () => {
  it('lights up the list a page belongs to', () => {
    expect(activeNav('/')?.label).toBe('Tổng quan');
    expect(activeNav('/reports')?.label).toBe('Báo cáo');
    expect(activeNav('/reports/57')?.label).toBe('Báo cáo');
    expect(activeNav('/users/12')?.label).toBe('Người dùng');
    expect(activeNav('/audit-logs')?.label).toBe('Nhật ký');
  });

  it('lights up nothing on a page that does not exist', () => {
    expect(activeNav('/reprots')).toBeUndefined();
    expect(activeNav('/reportsx')).toBeUndefined();
  });

  it('badge: hidden at 0, "99+" above 99', () => {
    expect(badgeText(0)).toBeNull();
    expect(badgeText(12)).toBe('12');
    expect(badgeText(99)).toBe('99');
    expect(badgeText(100)).toBe('99+');
  });

  it('tab title follows the W4 convention', () => {
    expect(tabTitle('Báo cáo')).toBe('Báo cáo · NezFocus Quản trị');
  });
});
