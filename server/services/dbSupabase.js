import { createClient } from '@supabase/supabase-js';

let supabase;

function getClient() {
  if (!supabase) {
    supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY
    );
  }
  return supabase;
}

const dbSupabase = {
  async saveUser(user) {
    const { error } = await getClient().from('users').insert(user);
    if (error) throw error;
  },

  async findUserByEmail(email) {
    const { data } = await getClient()
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle();
    return data || null;
  },

  async getUser(id) {
    const { data } = await getClient()
      .from('users')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    return data || null;
  },

  async createRoom(room) {
    const { data, error } = await getClient()
      .from('rooms')
      .insert(room)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async getRoom(id) {
    const { data } = await getClient()
      .from('rooms')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    return data || null;
  },

  async findRoomByCode(code) {
    const { data } = await getClient()
      .from('rooms')
      .select('*')
      .eq('code', code)
      .eq('isActive', true)
      .maybeSingle();
    return data || null;
  },

  async getActiveRooms() {
    const { data } = await getClient()
      .from('rooms')
      .select('*')
      .eq('isActive', true)
      .order('createdAt', { ascending: false });
    return data || [];
  },

  async addPlayerToRoom(roomId, player) {
    const { error } = await getClient()
      .from('room_players')
      .upsert(
        { room_id: roomId, user_id: player.id, display_name: player.displayName, role: player.role },
        { onConflict: 'room_id,user_id' }
      );
    if (error) throw error;
  },

  async removePlayerFromRoom(roomId, userId) {
    await getClient()
      .from('room_players')
      .delete()
      .eq('room_id', roomId)
      .eq('user_id', userId);
  },

  async getRoomPlayers(roomId) {
    const { data } = await getClient()
      .from('room_players')
      .select('*')
      .eq('room_id', roomId);
    return (data || []).map((p) => ({
      id: p.user_id,
      displayName: p.display_name,
      role: p.role,
    }));
  },

  async saveMessage(roomId, msg) {
    const { error } = await getClient().from('messages').insert({
      id: msg.id,
      room_id: roomId,
      type: msg.type,
      user_id: msg.userId,
      username: msg.username,
      text: msg.text,
      formula: msg.formula || null,
      result: msg.result || null,
      total: msg.total || null,
      timestamp: new Date(msg.timestamp).toISOString(),
    });
    if (error) throw error;
  },

  async saveCharacter(character) {
    const { error } = await getClient().from('characters').upsert(
      {
        user_id: character.userId,
        room_id: character.roomId,
        name: character.name,
        attributes: character.attributes,
      },
      { onConflict: 'user_id,room_id' }
    );
    if (error) throw error;
  },

  async getCharacter(userId, roomId) {
    const { data } = await getClient()
      .from('characters')
      .select('*')
      .eq('user_id', userId)
      .eq('room_id', roomId)
      .maybeSingle();
    if (!data) return null;
    return {
      userId: data.user_id,
      roomId: data.room_id,
      name: data.name,
      attributes: data.attributes,
    };
  },

  async updateCharacter(userId, roomId, data) {
    const { error } = await getClient()
      .from('characters')
      .update({
        name: data.name,
        attributes: data.attributes,
      })
      .eq('user_id', userId)
      .eq('room_id', roomId);
    if (error) throw error;
  },
};

export default dbSupabase;
