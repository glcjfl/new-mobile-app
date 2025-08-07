const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { executeQuery } = require('../config/database');
const { createError } = require('../utils/errorHandler');

/**
 * 사용자 회원가입
 */
const register = async (req, res, next) => {
  try {
    const { username, email, password, country, phone } = req.body;

    // 이메일 중복 확인
    const existingEmail = await executeQuery(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingEmail.length > 0) {
      return res.status(400).json({
        success: false,
        message: '이미 사용 중인 이메일입니다.'
      });
    }

    // 사용자명 중복 확인
    const existingUsername = await executeQuery(
      'SELECT id FROM users WHERE username = ?',
      [username]
    );

    if (existingUsername.length > 0) {
      return res.status(400).json({
        success: false,
        message: '이미 사용 중인 사용자명입니다.'
      });
    }

    // 비밀번호 해시화
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // 사용자 생성
    const result = await executeQuery(
      `INSERT INTO users (username, email, password_hash, country, phone, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
      [username, email, passwordHash, country, phone || null]
    );

    // JWT 토큰 생성
    const token = jwt.sign(
      { 
        id: result.insertId, 
        username, 
        email, 
        country,
        is_admin: false 
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: '회원가입이 완료되었습니다.',
      data: {
        user: {
          id: result.insertId,
          username,
          email,
          country,
          phone
        },
        token
      }
    });
  } catch (error) {
    next(createError(500, '회원가입 중 오류가 발생했습니다.', error));
  }
};

/**
 * 사용자 로그인
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 사용자 조회
    const users = await executeQuery(
      'SELECT * FROM users WHERE email = ? AND is_active = TRUE',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: '이메일 또는 비밀번호가 올바르지 않습니다.'
      });
    }

    const user = users[0];

    // 비밀번호 검증
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: '이메일 또는 비밀번호가 올바르지 않습니다.'
      });
    }

    // JWT 토큰 생성
    const token = jwt.sign(
      { 
        id: user.user_id, 
        username: user.username, 
        email: user.email, 
        country: user.country,
        is_admin: user.is_admin 
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: '로그인이 완료되었습니다.',
      data: {
        user: {
          id: user.user_id,
          username: user.username,
          email: user.email,
          country: user.country,
          phone: user.phone,
          is_admin: user.is_admin
        },
        token
      }
    });
  } catch (error) {
    next(createError(500, '로그인 중 오류가 발생했습니다.', error));
  }
};

/**
 * 현재 사용자 정보 조회
 */
const getCurrentUser = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const users = await executeQuery(
      'SELECT user_id, username, email, country, phone, is_admin, created_at FROM users WHERE user_id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: '사용자를 찾을 수 없습니다.'
      });
    }

    const user = users[0];

    res.json({
      success: true,
      data: {
        user: {
          id: user.user_id,
          username: user.username,
          email: user.email,
          country: user.country,
          phone: user.phone,
          is_admin: user.is_admin,
          created_at: user.created_at
        }
      }
    });
  } catch (error) {
    next(createError(500, '사용자 정보 조회 중 오류가 발생했습니다.', error));
  }
};

/**
 * 비밀번호 변경
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    // 현재 사용자 정보 조회
    const users = await executeQuery(
      'SELECT password_hash FROM users WHERE user_id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: '사용자를 찾을 수 없습니다.'
      });
    }

    // 현재 비밀번호 검증
    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword, 
      users[0].password_hash
    );

    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: '현재 비밀번호가 올바르지 않습니다.'
      });
    }

    // 새 비밀번호 해시화
    const saltRounds = 12;
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

    // 비밀번호 업데이트
    await executeQuery(
      'UPDATE users SET password_hash = ?, updated_at = NOW() WHERE user_id = ?',
      [newPasswordHash, userId]
    );

    res.json({
      success: true,
      message: '비밀번호가 성공적으로 변경되었습니다.'
    });
  } catch (error) {
    next(createError(500, '비밀번호 변경 중 오류가 발생했습니다.', error));
  }
};

/**
 * 사용자 프로필 업데이트
 */
const updateProfile = async (req, res, next) => {
  try {
    const { username, phone } = req.body;
    const userId = req.user.id;

    // 사용자명 중복 확인 (본인 제외)
    if (username) {
      const existingUsername = await executeQuery(
        'SELECT user_id FROM users WHERE username = ? AND user_id != ?',
        [username, userId]
      );

      if (existingUsername.length > 0) {
        return res.status(400).json({
          success: false,
          message: '이미 사용 중인 사용자명입니다.'
        });
      }
    }

    // 프로필 업데이트
    const updateFields = [];
    const updateValues = [];

    if (username) {
      updateFields.push('username = ?');
      updateValues.push(username);
    }

    if (phone !== undefined) {
      updateFields.push('phone = ?');
      updateValues.push(phone);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: '업데이트할 정보가 없습니다.'
      });
    }

    updateFields.push('updated_at = NOW()');
    updateValues.push(userId);

    await executeQuery(
      `UPDATE users SET ${updateFields.join(', ')} WHERE user_id = ?`,
      updateValues
    );

    res.json({
      success: true,
      message: '프로필이 성공적으로 업데이트되었습니다.'
    });
  } catch (error) {
    next(createError(500, '프로필 업데이트 중 오류가 발생했습니다.', error));
  }
};

/**
 * 토큰 갱신
 */
const refreshToken = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // 사용자 정보 조회
    const users = await executeQuery(
      'SELECT user_id, username, email, country, is_admin FROM users WHERE user_id = ? AND is_active = TRUE',
      [userId]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: '유효하지 않은 토큰입니다.'
      });
    }

    const user = users[0];

    // 새 토큰 생성
    const newToken = jwt.sign(
      { 
        id: user.user_id, 
        username: user.username, 
        email: user.email, 
        country: user.country,
        is_admin: user.is_admin 
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: '토큰이 갱신되었습니다.',
      data: {
        token: newToken
      }
    });
  } catch (error) {
    next(createError(500, '토큰 갱신 중 오류가 발생했습니다.', error));
  }
};

module.exports = {
  register,
  login,
  getCurrentUser,
  changePassword,
  updateProfile,
  refreshToken
}; 